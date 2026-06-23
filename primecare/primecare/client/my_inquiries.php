<?php
/**
 * PrimeCare Pharmaceutical Distributors
 * Client Portal - My Inquiries Monitor (Independent Section)
 */
require_once dirname(__DIR__) . '/database/config.php';

// Session protection
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'client') {
    header("Location: login.php");
    exit;
}

$client_id = $_SESSION['user_id'];

// Query my inquiries (join medicines table to fetch parent compound name and properties)
$query = "SELECT i.*, m.name as medicine_name, m.category as medicine_category 
          FROM inquiries i 
          JOIN medicines m ON i.medicine_id = m.id 
          WHERE i.user_id = $client_id 
          ORDER BY i.created_at DESC";

$result = mysqli_query($conn, $query);
$inquiries = [];
if ($result) {
    while ($row = mysqli_fetch_assoc($result)) {
        $inquiries[] = $row;
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Inquiries - PrimeCare</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
    <style>
        body {
            display: flex;
            flex-direction: column;
            min-height: 100vh;
            margin: 0;
        }
        .container {
            flex: 1;
        }
        .thread-entry {
            background-color: white;
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            padding: 1.5rem;
            margin-bottom: 1.5rem;
            box-shadow: var(--shadow-sm);
        }
        .thread-title-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #f1f5f9;
            padding-bottom: 0.75rem;
            margin-bottom: 1rem;
        }
        .msg-bubble-client {
            background-color: #f8fafc;
            border-radius: var(--radius-sm);
            padding: 1rem;
            margin-bottom: 1rem;
            position: relative;
        }
        .msg-bubble-admin {
            background-color: #eff6ff;
            border-left: 4px solid var(--primary-color);
            border-radius: var(--radius-sm);
            padding: 1rem;
            margin-bottom: 1rem;
        }
        .status-responded {
            background-color: #eff6ff;
            color: #2563eb;
            border: 1px solid #bfdbfe;
        }
    </style>
</head>
<body>

    <!-- Header Navigation -->
    <nav class="premium-capsule-nav">
        <div class="brand" style="cursor:pointer" onclick="window.location.href='../index.php'">
            <div class="ppd-capsule-logo">
                <span>ppd</span>
            </div>
        </div>
        <ul class="nav-links">
            <li><a href="../index.php">Home</a></li>
            <li><a href="home.php">Available Medicine</a></li>
            <li><a href="my_inquiries.php" class="nav-link-active-yellow">My Inquiries</a></li>
            <li><a href="my_orders.php">My Orders</a></li>
            <li>
                <a href="cart.php" title="Cart" style="display: inline-flex; align-items: center; vertical-align: middle;">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    <span>(<?php echo isset($_SESSION['cart']) ? count($_SESSION['cart']) : 0; ?>)</span>
                </a>
            </li>
            <li><a href="logout.php" style="color:#ef4444 !important;">Logout</a></li>
        </ul>
    </nav>

    <!-- Main Content Container -->
    <main class="container">
        
        <div style="margin-bottom:1.5rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem">
            <a href="home.php" style="font-weight: 600;">&larr; Back to Dashboard</a>
        </div>

        <div style="margin-bottom: 2rem;">
            <h1 style="font-size:1.75rem; font-weight:800; color:var(--primary-dark)">My Inquiries</h1>
            <p style="color:var(--text-muted); font-size:0.9rem">Track thread messages, check administrative reviews, and audit product feedback.</p>
        </div>

        <!-- INQUIRIES VIEW -->
        <div id="inquiries-tab" class="tab-content active">
            <?php if (empty($inquiries)): ?>
                <div style="text-align:center; padding:4rem; background-color:white; border:1px solid var(--border-color); border-radius:var(--radius-md)">
                    <h3 style="margin-bottom:0.25rem">No sent inquiries catalogued.</h3>
                    <p style="font-size:0.85rem; color:var(--text-muted)">Select a medicine compound from the catalog to submit your first stock inquiry.</p>
                </div>
            <?php else: ?>
                <?php foreach ($inquiries as $inq): ?>
                    <?php 
                        $status_lower = strtolower($inq['status']);
                        $badgeClass = "status-pending";
                        if ($status_lower === 'reviewed') {
                            $badgeClass = "status-reviewed";
                        } elseif ($status_lower === 'responded') {
                            $badgeClass = "status-responded";
                        } elseif ($status_lower === 'processed') {
                            $badgeClass = "status-processed";
                        }
                    ?>
                    <div class="thread-entry">
                        <div class="thread-title-row">
                            <div style="display:flex; align-items:center; gap:0.5rem">
                                <span style="font-size:0.8rem; background-color:#eff6ff; color:#1e40af; font-weight:700; padding:2px 8px; border-radius:4px">REFID: #PCQ-<?php echo sprintf('%04d', $inq['id']); ?></span>
                                <strong style="font-size:1.15rem; color:var(--primary-dark)"><?php echo htmlspecialchars($inq['medicine_name']); ?></strong>
                            </div>
                            <span class="status-badge <?php echo $badgeClass; ?>"><?php echo htmlspecialchars($inq['status']); ?></span>
                        </div>
                        
                        <div class="msg-bubble-client">
                            <span style="font-weight:700; font-size:0.8rem; color:var(--primary-color)">INSTITUTION OUTBOX (ME)</span>
                            <p style="margin:0.25rem 0 0.5rem; word-wrap:break-word; line-height:1.5"><?php echo nl2br(htmlspecialchars($inq['message'])); ?></p>
                            <span style="font-size:0.7rem; color:var(--text-muted)">Submitted: <?php echo date('M d, Y h:i A', strtotime($inq['created_at'])); ?></span>
                        </div>

                        <?php if (!empty($inq['response'])): ?>
                            <div class="msg-bubble-admin">
                                <span style="font-weight:700; font-size:0.8rem; color:#1e40af">PRIMECARE ADMINISTRATOR STAFF REPLY</span>
                                <p style="margin:0.25rem 0 0; word-wrap:break-word; line-height:1.5; color:#1e3a8a; font-weight:500"><?php echo nl2br(htmlspecialchars($inq['response'])); ?></p>
                            </div>
                        <?php else: ?>
                            <div style="background-color:#fffbeb; padding:0.85rem; border-radius:4px; border-left:3px solid #f59e0b; font-size:0.8rem; color:#b45309; font-weight:500">
                                ⏳ Inquiry is awaiting administration staff reply details. Updates populate automatically.
                            </div>
                        <?php endif; ?>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>

    </main>

    <!-- Footer Area -->
    <footer class="footer">
        <p>&copy; 2026 PrimeCare Pharmaceutical Distributors. Managed System Portal.</p>
    </footer>

    <!-- Scripts Integration -->
    <script src="../js/script.js"></script>
</body>
</html>
