<?php
declare(strict_types=1);

/* Same-origin CMS API for the IndoWebsite cPanel deployment. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
session_set_cookie_params(['httponly' => true, 'secure' => $secure, 'samesite' => 'Lax', 'path' => '/']);
session_start();

function reply(int $status, array $data): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function config(): array {
    static $value = null;
    if ($value !== null) return $value;
    $path = dirname(__DIR__, 2) . '/cms-config.php';
    if (!is_file($path)) throw new RuntimeException('CMS setup is incomplete: cms-config.php is missing.');
    $value = require $path;
    if (!is_array($value)) throw new RuntimeException('CMS configuration is invalid.');
    return $value;
}

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $c = config();
    $pdo = new PDO(
        'mysql:host=' . $c['db_host'] . ';dbname=' . $c['db_name'] . ';charset=utf8mb4',
        $c['db_user'],
        $c['db_password'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
    );
    $pdo->exec("CREATE TABLE IF NOT EXISTS cms_documents (
        id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
        draft_json LONGTEXT NOT NULL,
        published_json LONGTEXT NULL,
        draft_saved_at DATETIME NULL,
        published_at DATETIME NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    $pdo->exec("CREATE TABLE IF NOT EXISTS cms_admin (
        id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
        password_hash VARCHAR(255) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    $pdo->exec("CREATE TABLE IF NOT EXISTS cms_media (
        id VARCHAR(100) NOT NULL PRIMARY KEY,
        file_name VARCHAR(100) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        file_size BIGINT UNSIGNED NOT NULL,
        is_published TINYINT(1) NOT NULL DEFAULT 0,
        published_file_name VARCHAR(100) NULL,
        published_mime_type VARCHAR(100) NULL,
        published_file_size BIGINT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    return $pdo;
}

function require_admin(): void {
    if (empty($_SESSION['cms_admin'])) reply(401, ['ok' => false, 'error' => 'Please sign in to Studio.']);
}

function request_json(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 12000000) reply(413, ['ok' => false, 'error' => 'The content is too large.']);
    $data = json_decode($raw, true);
    if (!is_array($data)) reply(400, ['ok' => false, 'error' => 'Invalid JSON request.']);
    return $data;
}

function collect_media_refs($value, array &$ids): void {
    if (is_string($value) && strpos($value, 'media:') === 0) {
        $id = substr($value, 6);
        if (preg_match('/^[A-Za-z0-9_-]{8,100}$/', $id)) $ids[] = $id;
    } elseif (is_array($value)) {
        foreach ($value as $child) collect_media_refs($child, $ids);
    }
}

function check_origin(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') return;
    $originHost = parse_url($origin, PHP_URL_HOST);
    $requestHost = explode(':', $_SERVER['HTTP_HOST'] ?? '', 2)[0];
    if (!$originHost || strcasecmp($originHost, $requestHost) !== 0) reply(403, ['ok' => false, 'error' => 'Cross-site requests are not allowed.']);
}

try {
    $pdo = db();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $action = $_GET['action'] ?? '';
    if ($method !== 'GET') check_origin();

    if ($method === 'GET' && $action === 'status') {
        $hasAdmin = (bool)$pdo->query('SELECT COUNT(*) FROM cms_admin')->fetchColumn();
        $hasPublished = (bool)$pdo->query('SELECT COUNT(*) FROM cms_documents WHERE id=1 AND published_json IS NOT NULL')->fetchColumn();
        reply(200, ['ok' => true, 'authenticated' => !empty($_SESSION['cms_admin']), 'setupRequired' => !$hasAdmin, 'hasPublished' => $hasPublished]);
    }

    if ($method === 'POST' && $action === 'setup') {
        $data = request_json();
        $c = config();
        $key = (string)($data['setupKey'] ?? '');
        $password = (string)($data['password'] ?? '');
        $hasAdmin = (bool)$pdo->query('SELECT COUNT(*) FROM cms_admin')->fetchColumn();
        if ($hasAdmin) reply(409, ['ok' => false, 'error' => 'Studio is already set up. Sign in instead.']);
        if (empty($c['setup_key']) || strlen((string)$c['setup_key']) < 32 || !hash_equals((string)$c['setup_key'], $key)) reply(403, ['ok' => false, 'error' => 'The setup key is not valid.']);
        if (strlen($password) < 14 || strlen($password) > 200) reply(400, ['ok' => false, 'error' => 'Choose a password between 14 and 200 characters.']);
        $stmt = $pdo->prepare('INSERT INTO cms_admin (id, password_hash) VALUES (1, ?)');
        $stmt->execute([password_hash($password, PASSWORD_DEFAULT)]);
        session_regenerate_id(true);
        $_SESSION['cms_admin'] = true;
        reply(200, ['ok' => true]);
    }

    if ($method === 'POST' && $action === 'login') {
        $data = request_json();
        $stmt = $pdo->query('SELECT password_hash FROM cms_admin WHERE id=1');
        $hash = $stmt->fetchColumn();
        if (!$hash || !password_verify((string)($data['password'] ?? ''), (string)$hash)) reply(401, ['ok' => false, 'error' => 'Email or password is incorrect.']);
        session_regenerate_id(true);
        $_SESSION['cms_admin'] = true;
        reply(200, ['ok' => true]);
    }

    if ($method === 'POST' && $action === 'logout') {
        $_SESSION = [];
        session_destroy();
        reply(200, ['ok' => true]);
    }

    if ($method === 'GET' && $action === 'published') {
        $row = $pdo->query('SELECT published_json, published_at FROM cms_documents WHERE id=1')->fetch();
        $content = $row && $row['published_json'] !== null ? json_decode($row['published_json'], true) : null;
        reply(200, ['ok' => true, 'content' => $content, 'publishedAt' => $row['published_at'] ?? null]);
    }

    if ($method === 'GET' && $action === 'draft') {
        require_admin();
        $row = $pdo->query('SELECT draft_json, published_json, draft_saved_at, published_at FROM cms_documents WHERE id=1')->fetch();
        reply(200, [
            'ok' => true,
            'draft' => $row ? json_decode($row['draft_json'], true) : null,
            'published' => $row && $row['published_json'] !== null ? json_decode($row['published_json'], true) : null,
            'draftSavedAt' => $row['draft_saved_at'] ?? null,
            'publishedAt' => $row['published_at'] ?? null,
        ]);
    }

    if ($method === 'POST' && $action === 'upload') {
        require_admin();
        if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) reply(400, ['ok' => false, 'error' => 'The upload failed. Check the hosting file size limit and try again.']);
        $id = (string)($_POST['id'] ?? '');
        if (!preg_match('/^[A-Za-z0-9_-]{8,100}$/', $id)) reply(400, ['ok' => false, 'error' => 'Invalid media id.']);
        $tmp = $_FILES['file']['tmp_name'];
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp) ?: '';
        $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif', 'image/avif' => 'avif', 'image/svg+xml' => 'svg', 'video/mp4' => 'mp4', 'video/webm' => 'webm'];
        $fontMimes = ['woff2' => 'font/woff2', 'woff' => 'font/woff', 'ttf' => 'font/ttf', 'otf' => 'font/otf'];
        $extension = strtolower(pathinfo((string)$_FILES['file']['name'], PATHINFO_EXTENSION));
        if (isset($fontMimes[$extension])) {
            $mime = $fontMimes[$extension];
            $extensions[$mime] = $extension;
        }
        if (!isset($extensions[$mime])) reply(415, ['ok' => false, 'error' => 'Use JPG, PNG, WebP, GIF, AVIF, SVG, MP4, WebM, OTF, TTF, WOFF or WOFF2 media.']);
        $c = config();
        $dir = rtrim((string)$c['storage_dir'], '/');
        if (!is_dir($dir) && !mkdir($dir, 0750, true) && !is_dir($dir)) reply(500, ['ok' => false, 'error' => 'Hosting media storage could not be created.']);
        $fileName = bin2hex(random_bytes(24)) . '.' . $extensions[$mime];
        if (!move_uploaded_file($tmp, $dir . '/' . $fileName)) reply(500, ['ok' => false, 'error' => 'Hosting could not save this media file.']);
        $stmt = $pdo->prepare('INSERT INTO cms_media (id, file_name, mime_type, file_size) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE file_name=VALUES(file_name), mime_type=VALUES(mime_type), file_size=VALUES(file_size)');
        $stmt->execute([$id, $fileName, $mime, (int)$_FILES['file']['size']]);
        reply(200, ['ok' => true, 'src' => '/api/cms.php?action=media&id=' . rawurlencode($id)]);
    }

    if ($method === 'POST' && ($action === 'save' || $action === 'publish')) {
        require_admin();
        $data = request_json();
        if (!isset($data['content']) || !is_array($data['content'])) reply(400, ['ok' => false, 'error' => 'No valid CMS content was provided.']);
        $json = json_encode($data['content'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($json === false || strlen($json) > 12000000) reply(413, ['ok' => false, 'error' => 'The content is too large to save.']);
        $now = gmdate('Y-m-d H:i:s');
        $pdo->beginTransaction();
        if ($action === 'publish') {
            $stmt = $pdo->prepare('INSERT INTO cms_documents (id, draft_json, published_json, draft_saved_at, published_at) VALUES (1, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE draft_json=VALUES(draft_json), published_json=VALUES(published_json), draft_saved_at=VALUES(draft_saved_at), published_at=VALUES(published_at)');
            $stmt->execute([$json, $json, $now, $now]);
            $pdo->exec('UPDATE cms_media SET is_published=0');
            $ids = [];
            collect_media_refs($data['content'], $ids);
            foreach (($data['content']['design']['fonts'] ?? []) as $font) if (is_array($font) && isset($font['id'])) $ids[] = (string)$font['id'];
            $ids = array_values(array_unique(array_filter($ids, static fn($id) => preg_match('/^[A-Za-z0-9_-]{8,100}$/', $id))));
            if ($ids) {
                $marks = implode(',', array_fill(0, count($ids), '?'));
                $stmt = $pdo->prepare("UPDATE cms_media SET is_published=1, published_file_name=file_name, published_mime_type=mime_type, published_file_size=file_size WHERE id IN ($marks)");
                $stmt->execute($ids);
            }
        } else {
            $stmt = $pdo->prepare('INSERT INTO cms_documents (id, draft_json, draft_saved_at) VALUES (1, ?, ?) ON DUPLICATE KEY UPDATE draft_json=VALUES(draft_json), draft_saved_at=VALUES(draft_saved_at)');
            $stmt->execute([$json, $now]);
        }
        $pdo->commit();
        reply(200, ['ok' => true, 'savedAt' => $now, 'publishedAt' => $action === 'publish' ? $now : null]);
    }

    if ($method === 'GET' && $action === 'media') {
        $id = (string)($_GET['id'] ?? '');
        if (!preg_match('/^[A-Za-z0-9_-]{8,100}$/', $id)) reply(404, ['ok' => false]);
        $stmt = $pdo->prepare('SELECT file_name, mime_type, file_size, is_published, published_file_name, published_mime_type, published_file_size FROM cms_media WHERE id=?');
        $stmt->execute([$id]);
        $media = $stmt->fetch();
        if (!$media || (!$media['is_published'] && empty($_SESSION['cms_admin']))) reply(404, ['ok' => false]);
        $useDraft = !empty($_SESSION['cms_admin']);
        $fileName = $useDraft ? $media['file_name'] : $media['published_file_name'];
        $mimeType = $useDraft ? $media['mime_type'] : $media['published_mime_type'];
        $fileSize = $useDraft ? $media['file_size'] : $media['published_file_size'];
        if (!$fileName || !$mimeType) reply(404, ['ok' => false]);
        $path = rtrim((string)config()['storage_dir'], '/') . '/' . basename($fileName);
        if (!is_file($path)) reply(404, ['ok' => false]);
        header('Content-Type: ' . $mimeType);
        header('Content-Length: ' . (string)($fileSize ?: filesize($path)));
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: ' . (!$useDraft && $media['is_published'] ? 'public, max-age=31536000, immutable' : 'private, no-store'));
        if ($mimeType === 'image/svg+xml') header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox");
        readfile($path);
        exit;
    }

    reply(404, ['ok' => false, 'error' => 'Unknown CMS API action.']);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) $pdo->rollBack();
    error_log('[AzmyJourney CMS] ' . $e->getMessage());
    reply(503, ['ok' => false, 'error' => 'IndoWebsite CMS is unavailable. Check its private server configuration and MySQL connection.']);
}
