<?php

declare(strict_types=1);

/*
 * OpenCaptcha 最小 PHP 参考后端。
 *
 * 演示 /captcha/assess、/captcha/challenge、/captcha/answer、/captcha/verify
 * 的完整闭环：一次性 challenge、坐标校验、轨迹校验、一次性 verification。
 *
 * 这是演示实现，不是生产安全边界。生产环境请换成 Redis / 数据库、限流与
 * 更严格的轨迹评分，并把 verify 逻辑放进登录 / 注册接口。
 */

const BG_WIDTH = 620;
const BG_HEIGHT = 310;
const PIECE = 60;
const TOLERANCE_X = 8;
const TOLERANCE_Y = 2;
const CHALLENGE_TTL = 120;
const VERIFY_TTL = 180;

const STORAGE_DIR = __DIR__ . '/../storage';
const STORAGE_FILE = STORAGE_DIR . '/data.json';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
$allowedOrigin = getenv('OPENCAPTCHA_ALLOWED_ORIGIN') ?: '*';
header('Access-Control-Allow-Origin: ' . $allowedOrigin);
if ($allowedOrigin !== '*') {
    header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function respond(array $data): never
{
    echo json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $code, string $message, int $status = 200): never
{
    http_response_code($status);
    echo json_encode([
        'ok' => false,
        'error' => ['code' => $code, 'message' => $message],
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonInput(): array
{
    $raw = file_get_contents('php://input');
    if ($raw !== false && strlen($raw) > 65536) {
        fail('captcha.invalid', 'Payload too large', 413);
    }
    $contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
    if ($contentType !== '' && !str_starts_with($contentType, 'application/json')) {
        fail('captcha.invalid', 'Expected application/json', 415);
    }
    $data = json_decode($raw ?: '{}', true);
    return is_array($data) ? $data : [];
}

function ensureStorage(): void
{
    if (!is_dir(STORAGE_DIR)) {
        mkdir(STORAGE_DIR, 0750, true);
    }
    if (!file_exists(STORAGE_FILE)) {
        file_put_contents(STORAGE_FILE, json_encode(['challenges' => [], 'verifications' => []]), LOCK_EX);
    }
}

/**
 * @param callable(array<string, mixed>&): mixed $callback
 */
function withStore(callable $callback): mixed
{
    ensureStorage();
    $handle = fopen(STORAGE_FILE, 'c+');
    if ($handle === false) {
        fail('captcha.unavailable', 'Unable to open captcha storage', 500);
    }

    flock($handle, LOCK_EX);
    $raw = stream_get_contents($handle);
    $data = json_decode($raw ?: '', true);
    if (!is_array($data)) {
        $data = [];
    }
    if (!isset($data['challenges']) || !is_array($data['challenges'])) {
        $data['challenges'] = [];
    }
    if (!isset($data['verifications']) || !is_array($data['verifications'])) {
        $data['verifications'] = [];
    }

    $now = time();
    foreach ($data['challenges'] as $key => $entry) {
        if (($entry['expires'] ?? 0) < $now) {
            unset($data['challenges'][$key]);
        }
    }
    foreach ($data['verifications'] as $key => $entry) {
        if (($entry['expires'] ?? 0) < $now) {
            unset($data['verifications'][$key]);
        }
    }

    $result = $callback($data);

    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($data, JSON_UNESCAPED_UNICODE));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);

    return $result;
}

function createBackground(): GdImage
{
    $image = imagecreatetruecolor(BG_WIDTH, BG_HEIGHT);
    imageantialias($image, true);

    $top = [random_int(80, 160), random_int(120, 210), random_int(160, 250)];
    $bottom = [random_int(10, 80), random_int(30, 100), random_int(40, 130)];

    for ($y = 0; $y < BG_HEIGHT; $y += 1) {
        $ratio = $y / BG_HEIGHT;
        $color = imagecolorallocate(
            $image,
            (int) ($top[0] + ($bottom[0] - $top[0]) * $ratio),
            (int) ($top[1] + ($bottom[1] - $top[1]) * $ratio),
            (int) ($top[2] + ($bottom[2] - $top[2]) * $ratio),
        );
        imageline($image, 0, $y, BG_WIDTH - 1, $y, $color);
    }

    for ($i = 0; $i < 18; $i += 1) {
        $color = imagecolorallocatealpha(
            $image,
            random_int(20, 255),
            random_int(20, 255),
            random_int(20, 255),
            random_int(70, 115),
        );
        imagefilledellipse(
            $image,
            random_int(0, BG_WIDTH),
            random_int(0, BG_HEIGHT),
            random_int(80, 260),
            random_int(50, 190),
            $color,
        );
    }

    return $image;
}

function drawHole(GdImage $image, int $x, int $y): void
{
    $fill = imagecolorallocatealpha($image, 2, 6, 23, 82);
    $white = imagecolorallocatealpha($image, 255, 255, 255, 24);
    imagefilledrectangle($image, $x, $y, $x + PIECE - 1, $y + PIECE - 1, $fill);
    imagerectangle($image, $x, $y, $x + PIECE - 1, $y + PIECE - 1, $white);
}

function createPiece(GdImage $background, int $x, int $y): GdImage
{
    $strip = imagecreatetruecolor(PIECE, BG_HEIGHT);
    imagealphablending($strip, false);
    imagesavealpha($strip, true);
    $transparent = imagecolorallocatealpha($strip, 0, 0, 0, 127);
    imagefilledrectangle($strip, 0, 0, PIECE - 1, BG_HEIGHT - 1, $transparent);
    imagealphablending($strip, true);

    imagecopy($strip, $background, 0, $y, $x, $y, PIECE, PIECE);

    $white = imagecolorallocate($strip, 255, 255, 255);
    imagerectangle($strip, 0, $y, PIECE - 1, $y + PIECE - 1, $white);

    return $strip;
}

function chooseDecoy(int $realX, int $realY): array
{
    $rows = [30, 115, 200];
    $candidates = array_values(array_filter(
        $rows,
        static fn (int $row): bool => abs($row - $realY) >= PIECE + 20,
    ));
    $y = $candidates !== []
        ? $candidates[array_rand($candidates)]
        : (($realY + 140) % (BG_HEIGHT - PIECE - 20)) + 10;

    $x = random_int(40, BG_WIDTH - PIECE - 40);
    if (abs($x - $realX) < PIECE + 16) {
        $x = ($x + 260) % (BG_WIDTH - PIECE - 40);
    }

    return [$x, $y];
}

function validNumber(mixed $value): bool
{
    return is_numeric($value) && is_finite((float) $value);
}

function parsePoint(mixed $value): ?array
{
    if (!is_array($value) || !isset($value['x'], $value['y'])) {
        return null;
    }
    if (!validNumber($value['x']) || !validNumber($value['y'])) {
        return null;
    }
    return ['x' => (float) $value['x'], 'y' => (float) $value['y']];
}

function validTrack(mixed $track, float $pointX): bool
{
    if (!is_array($track) || count($track) < 6) {
        return false;
    }

    $points = array_values($track);
    $first = $points[0];
    $last = $points[count($points) - 1];
    if (!is_array($first) || !is_array($last)) {
        return false;
    }

    foreach ([$first, $last] as $edge) {
        if (!isset($edge['x'], $edge['y'], $edge['t'])) {
            return false;
        }
        if (!validNumber($edge['x']) || !validNumber($edge['y']) || !validNumber($edge['t'])) {
            return false;
        }
    }

    $duration = (float) $last['t'] - (float) $first['t'];
    if ($duration < 200 || $duration > 30000) {
        return false;
    }
    if (abs((float) $last['x'] - $pointX) > TOLERANCE_X) {
        return false;
    }

    $previous = null;
    foreach ($points as $point) {
        if (!is_array($point) || !isset($point['x'], $point['y'], $point['t'])) {
            return false;
        }
        if (!validNumber($point['x']) || !validNumber($point['y']) || !validNumber($point['t'])) {
            return false;
        }
        if ($previous !== null) {
            if ((float) $point['t'] < (float) $previous['t']) {
                return false;
            }
            if ((float) $point['x'] < (float) $previous['x'] - 3) {
                return false;
            }
            if ((float) $point['x'] - (float) $previous['x'] > 160) {
                return false;
            }
        }
        $previous = $point;
    }

    return true;
}

$path = $_SERVER['PATH_INFO'] ?? null;
if (!is_string($path) || $path === '') {
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
}
$input = readJsonInput();

try {
    if ($path === '/captcha/assess') {
        $clientId = trim((string) ($input['clientId'] ?? ''));
        if ($clientId === '' || strlen($clientId) > 128) {
            fail('captcha.invalid', 'Missing or invalid clientId');
        }

        if (random_int(0, 1) === 1) {
            $verification = 'v_' . bin2hex(random_bytes(16));
            withStore(static function (array &$data) use ($verification, $clientId): void {
                $data['verifications'][$verification] = [
                    'clientId' => $clientId,
                    'challengeId' => null,
                    'expires' => time() + VERIFY_TTL,
                    'consumed' => false,
                ];
            });
            respond(['action' => 'pass', 'verification' => $verification]);
        }

        respond(['action' => 'challenge', 'type' => 'slide']);
    }

    if ($path === '/captcha/challenge') {
        $type = (string) ($input['type'] ?? 'slide');
        $clientId = trim((string) ($input['clientId'] ?? ''));

        if ($clientId === '' || strlen($clientId) > 128) {
            fail('captcha.invalid', 'Missing or invalid clientId');
        }
        if ($type !== 'slide') {
            fail('captcha.misconfigured', 'This example only implements the slide challenge');
        }

        $background = createBackground();
        $x = random_int(120, BG_WIDTH - PIECE - 120);
        $y = random_int(36, BG_HEIGHT - PIECE - 36);

        $piece = createPiece($background, $x, $y);
        drawHole($background, $x, $y);

        [$decoyX, $decoyY] = chooseDecoy($x, $y);
        drawHole($background, $decoyX, $decoyY);

        ob_start();
        imagejpeg($background, null, 88);
        $backgroundData = (string) ob_get_clean();

        ob_start();
        imagepng($piece);
        $pieceData = (string) ob_get_clean();

        $challengeId = 'c_' . bin2hex(random_bytes(16));
        withStore(static function (array &$data) use ($challengeId, $x, $y, $clientId): void {
            $data['challenges'][$challengeId] = [
                'type' => 'slide',
                'x' => $x,
                'y' => $y,
                'clientId' => $clientId,
                'expires' => time() + CHALLENGE_TTL,
                'verified' => false,
            ];
        });

        respond([
            'type' => 'slide',
            'challengeId' => $challengeId,
            'backgroundImage' => base64_encode($backgroundData),
            'imageMimeType' => 'image/jpeg',
            'pieceImage' => base64_encode($pieceData),
            'pieceY' => $y,
            'expiresIn' => CHALLENGE_TTL,
        ]);
    }

    if ($path === '/captcha/answer') {
        $type = (string) ($input['type'] ?? 'slide');
        $challengeId = trim((string) ($input['challengeId'] ?? ''));
        $clientId = trim((string) ($input['clientId'] ?? ''));
        $answer = $input['answer'] ?? null;
        $track = $input['track'] ?? null;

        if (
            $challengeId === '' ||
            strlen($challengeId) > 128 ||
            $clientId === '' ||
            strlen($clientId) > 128 ||
            !is_array($answer)
        ) {
            fail('captcha.invalid', 'Invalid answer payload');
        }
        if ($type !== 'slide') {
            fail('captcha.misconfigured', 'This example only implements the slide challenge');
        }

        $result = withStore(static function (array &$data) use (
            $challengeId,
            $clientId,
            $answer,
            $track,
        ): array {
            $entry = $data['challenges'][$challengeId] ?? null;
            if (!is_array($entry)) {
                return ['error' => ['captcha.expired', 'Challenge expired']];
            }
            if (($entry['verified'] ?? false) === true) {
                return ['error' => ['captcha.expired', 'Challenge already answered']];
            }
            if (($entry['clientId'] ?? '') !== $clientId) {
                return ['error' => ['captcha.client_mismatch', 'Client mismatch']];
            }
            if (($entry['type'] ?? '') !== 'slide') {
                return ['error' => ['captcha.invalid', 'Challenge type mismatch']];
            }

            $point = parsePoint($answer);
            if ($point === null) {
                return ['error' => ['captcha.invalid', 'Invalid point payload']];
            }

            $dx = abs($point['x'] - (float) ($entry['x'] ?? 0));
            $dy = abs($point['y'] - (float) ($entry['y'] ?? 0));
            if ($dx > TOLERANCE_X || $dy > TOLERANCE_Y) {
                return ['error' => ['captcha.invalid', 'Coordinate mismatch']];
            }
            if (!validTrack($track, $point['x'])) {
                return ['error' => ['captcha.invalid', 'Track rejected']];
            }

            $verification = 'v_' . bin2hex(random_bytes(16));
            $data['challenges'][$challengeId]['verified'] = true;
            $data['verifications'][$verification] = [
                'clientId' => $clientId,
                'challengeId' => $challengeId,
                'expires' => time() + VERIFY_TTL,
                'consumed' => false,
            ];

            return ['verification' => $verification];
        });

        if (isset($result['error'])) {
            fail((string) $result['error'][0], (string) $result['error'][1]);
        }

        respond(['verification' => $result['verification']]);
    }

    if ($path === '/captcha/verify') {
        $verifyToken = getenv('OPENCAPTCHA_VERIFY_TOKEN');
        if ($verifyToken) {
            $auth = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? '');
            if (!hash_equals('Bearer ' . $verifyToken, $auth)) {
                fail('captcha.invalid', 'Unauthorized', 401);
            }
        }
        $verification = trim((string) ($input['verification'] ?? ''));
        if ($verification === '' || strlen($verification) > 128) {
            fail('captcha.invalid', 'Missing or invalid verification');
        }

        $result = withStore(static function (array &$data) use ($verification): array {
            $entry = $data['verifications'][$verification] ?? null;
            if (!is_array($entry)) {
                return ['error' => ['captcha.expired', 'Verification expired']];
            }

            unset($data['verifications'][$verification]);
            $challengeId = $entry['challengeId'] ?? null;
            if (is_string($challengeId) && $challengeId !== '') {
                unset($data['challenges'][$challengeId]);
            }

            return ['verified' => true];
        });

        if (isset($result['error'])) {
            fail((string) $result['error'][0], (string) $result['error'][1]);
        }

        respond(['verified' => true]);
    }

    fail('captcha.not_found', 'Not found', 404);
} catch (Throwable $error) {
    fail('captcha.unavailable', 'Captcha server error', 500);
}
