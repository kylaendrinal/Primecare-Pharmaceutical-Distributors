<?php
/**
 * PrimeCare Pharmaceutical Distributors
 * Administrative Portal - Inquiries Processing Center (Independent)
 */
require_once dirname(__DIR__) . '/database/config.php';

// Session protection
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    header("Location: login.php");
    exit;
}

$error = '';
$success = '';

// Handle Inquiry Reply Submission
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_reply'])) {
    $inquiry_id = intval($_POST['inquiry_id']);
    $response = trim(mysqli_real_escape_string($conn, $_POST['response']));
    $status = trim(mysqli_real_escape_string($conn, $_POST['status']));

    if (in_array($status, ['Pending', 'Reviewed', 'Responded', 'Processed'])) {
        $update_sql = "UPDATE inquiries SET response = '$response', status = '$status' WHERE id = $inquiry_id";
        if (mysqli_query($conn, $update_sql)) {
            $success = "Successfully saved staff reply & updated Inquiry ref #PCQ-" . sprintf('%04d', $inquiry_id) . " to status '$status'!";
        } else {
            $error = "Could not update reply inside database: " . mysqli_error($conn);
        }
    } else {
        $error = "Unsupported inquiry status value.";
    }
}

// Load all inquiries inside database
$query = "SELECT i.*, u.fullname as client_fullname, u.username as client_username, m.name as medicine_name, m.category as medicine_category 
          FROM inquiries i 
          LEFT JOIN users u ON i.user_id = u.id 
          JOIN medicines m ON i.medicine_id = m.id 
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
    <title>Client Inquiries Processing - PrimeCare</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
    <style>
        .status-responded {
            background-color: #eff6ff;
            color: #2563eb;
            border: 1px solid #bfdbfe;
        }
        .response-box {
            background-color: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 1rem;
            margin-top: 0.75rem;
        }
    </style>
</head>
<body>

    <!-- Header Navbar -->
    <nav class="premium-capsule-nav">
        <div class="brand" style="cursor:pointer" onclick="window.location.href='dashboard.php'">
            <div class="ppd-capsule-logo">
                <span>ppd</span>
            </div>
            <span style="font-weight: 750; margin-left: 0.5rem; color: #ffffff !important;">Administration</span>
        </div>
        <ul class="nav-links">
            <li><a href="logout.php" style="color:#ef4444 !important;">Logout</a></li>
        </ul>
    </nav>

    <!-- Admin Sidebar Frame layout -->
    <div class="admin-layout">
        
        <!-- Left Sidebar Navigation -->
        <aside class="sidebar">
            <div class="sidebar-header" style="color:#f8fafc; font-weight:700">Core Navigation</div>
            <ul class="sidebar-menu">
                <li class="sidebar-item">
                    <a href="dashboard.php">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                        Dashboard Home
                    </a>
                </li>
                <li class="sidebar-item">
                    <a href="medicines.php">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>
                        Manage Medicines
                    </a>
                </li>
                <li class="sidebar-item active">
                    <a href="inquiries.php">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                        Client Inquiries
                        <?php 
                        $pending_inq_count = mysqli_num_rows(mysqli_query($conn, "SELECT id FROM inquiries WHERE status='Pending'"));
                        if ($pending_inq_count > 0): ?>
                            <span style="background-color:#ef4444; color:white; font-size:0.75rem; font-weight:700; padding:1px 6px; border-radius:99px; margin-left:auto"><?php echo $pending_inq_count; ?></span>
                        <?php endif; ?>
                    </a>
                </li>
                <li class="sidebar-item">
                    <a href="orders.php">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                        Purchase Orders
                        <?php 
                        $pending_ord_count = mysqli_num_rows(mysqli_query($conn, "SELECT id FROM orders WHERE status='Pending'"));
                        if ($pending_ord_count > 0): ?>
                            <span style="background-color:#ef4444; color:white; font-size:0.75rem; font-weight:700; padding:1px 6px; border-radius:99px; margin-left:auto"><?php echo $pending_ord_count; ?></span>
                        <?php endif; ?>
                    </a>
                </li>
                <li class="sidebar-item">
                    <a href="reports.php">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12H3"/><path d="M12 21V3"/></svg>
                        System Reports
                    </a>
                </li>
            </ul>
        </aside>

        <!-- Right Main Board -->
        <main class="admin-main">
            <h2 style="font-size:1.75rem; margin-bottom:1.5rem; font-weight:800; color:var(--text-color)">Client Technical Inquiries Workstation</h2>

            <?php if (!empty($error)): ?>
                <div class="alert alert-danger"><?php echo htmlspecialchars($error); ?></div>
            <?php endif; ?>

            <?php if (!empty($success)): ?>
                <div class="alert alert-success"><?php echo htmlspecialchars($success); ?></div>
            <?php endif; ?>

            <div style="background-color:var(--card-bg); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:1.5rem; box-shadow:var(--shadow-sm)">
                
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; flex-wrap:wrap; gap:1rem">
                    <div style="display:flex; gap:0.5rem; width: 100%;">
                        <input type="text" id="adminInqSearch" placeholder="Type pharmacy or compound keyword..." style="max-width:350px; padding:0.4rem 0.75rem; font-size:0.85rem; width: 100%;" onkeyup="filterInqRows()">
                    </div>
                </div>

                <div id="inquiriesThreadList">
                    <?php if (empty($inquiries)): ?>
                        <div style="text-align:center; padding:3.5rem; color:var(--text-muted); background-color:#f8fafc; border-radius:6px; border:1px dashed var(--border-color)">
                            <h3>No correspondence recorded inside database yet.</h3>
                        </div>
                    <?php else: ?>
                        <?php foreach ($inquiries as $inq): ?>
                            <?php 
                                $status_lower = strtolower($inq['status']);
                                $badgeClass = "status-pending";
                                if ($status_lower === 'reviewed') $badgeClass = "status-reviewed";
                                elseif ($status_lower === 'responded') $badgeClass = "status-responded";
                                elseif ($status_lower === 'processed') $badgeClass = "status-processed";
                                
                                $client_display = !empty($inq['client_fullname']) ? $inq['client_fullname'] : "Guest Client";
                            ?>
                            <div class="inquiry-card-row" data-client="<?php echo strtolower($client_display . ' ' . $inq['medicine_name']); ?>" style="background-color:white; border:1px solid var(--border-color); border-radius:8px; padding:1.5rem; margin-bottom:1.5rem; box-shadow:var(--shadow-sm)">
                                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:0.75rem; margin-bottom:1rem; flex-wrap:wrap; gap:0.5rem">
                                    <div>
                                        <span style="font-size:0.8rem; background-color:#f1f5f9; color:var(--text-color); font-weight:700; padding:3px 8px; border-radius:4px; margin-right:0.5rem">Inquiry #PCQ-<?php echo sprintf('%04d', $inq['id']); ?></span>
                                        <strong style="font-size:1.1rem; color:var(--primary-dark)"><?php echo htmlspecialchars($inq['medicine_name']); ?></strong>
                                    </div>
                                    <span class="status-badge <?php echo $badgeClass; ?>"><?php echo htmlspecialchars($inq['status']); ?></span>
                                </div>

                                <div style="background-color:#f8fafc; border-radius:6px; padding:1.25rem; margin-bottom:1rem">
                                    <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:#64748b; font-weight:700; margin-bottom:0.25rem">
                                        <span style="color:var(--primary-color)">FROM: <?php echo htmlspecialchars($client_display); ?> (User: @<?php echo htmlspecialchars($inq['client_username']); ?>)</span>
                                        <span>DATE: <?php echo date('M d, Y h:i A', strtotime($inq['created_at'])); ?></span>
                                    </div>
                                    <p style="margin:0; font-size:0.95rem; color:#1e293b; line-height:1.5"><?php echo nl2br(htmlspecialchars($inq['message'])); ?></p>
                                </div>

                                <!-- Response Form Thread -->
                                <form action="inquiries.php" method="POST" class="response-box">
                                    <input type="hidden" name="inquiry_id" value="<?php echo $inq['id']; ?>">
                                    <input type="hidden" name="submit_reply" value="1">
                                    
                                    <label style="display:block; font-size:0.8rem; font-weight:700; color:#475569; margin-bottom:0.5rem">REPLY TEXT RECORDED</label>
                                    <textarea name="response" rows="2" placeholder="Formulate reply terms, bulk pricing quotations, discount batches, pack schedules..." style="width:100%; border:1px solid #cbd5e1; border-radius:4px; padding:0.6rem; font-size:0.875rem; resize:vertical; margin-bottom:0.75rem"><?php echo htmlspecialchars($inq['response'] ?? ''); ?></textarea>
                                    
                                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem">
                                        <div style="display:flex; gap:0.35rem; align-items:center">
                                            <select name="status" style="padding:0.35rem 0.5rem; font-size:0.8rem; border-radius:4px; border:1px solid #cbd5e1; background:white">
                                                <option value="Pending" <?php echo ($inq['status'] === 'Pending') ? 'selected' : ''; ?>>Pending</option>
                                                <option value="Reviewed" <?php echo ($inq['status'] === 'Reviewed') ? 'selected' : ''; ?>>Reviewed</option>
                                                <option value="Responded" <?php echo ($inq['status'] === 'Responded' || !empty($inq['response'])) ? 'selected' : ''; ?>>Responded</option>
                                                <option value="Processed" <?php echo ($inq['status'] === 'Processed') ? 'selected' : ''; ?>>Processed</option>
                                            </select>
                                            <button type="submit" class="btn btn-primary btn-sm" style="font-size:0.8rem; padding:0.4rem 1.25rem">
                                                💾 Save Reply & Update Status
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>

        </main>
    </div>

    <!-- Scripts Integration -->
    <script>
        function filterInqRows() {
            const q = document.getElementById("adminInqSearch").value.toLowerCase().trim();
            const rows = document.querySelectorAll(".inquiry-card-row");
            rows.forEach(row => {
                const text = row.getAttribute("data-client");
                if (text.includes(q)) {
                    row.style.display = "";
                } else {
                    row.style.display = "none";
                }
            });
        }
    </script>
</body>
</html>
