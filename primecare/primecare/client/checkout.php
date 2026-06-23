<?php
/**
 * PrimeCare Pharmaceutical Distributors
 * Client Checkout Page
 */
require_once dirname(__DIR__) . '/database/config.php';

// Session protection
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'client') {
    header("Location: login.php");
    exit;
}

if (empty($_SESSION['cart'])) {
    header("Location: cart.php");
    exit;
}

// Get selected item IDs and intersect with existing cart keys
$selected_ids = isset($_SESSION['selected_items']) ? $_SESSION['selected_items'] : [];
$selected_ids = array_intersect($selected_ids, array_keys($_SESSION['cart']));

if (empty($selected_ids)) {
    $_SESSION['flash_error'] = "Please select at least one item to proceed to Checkout.";
    header("Location: cart.php");
    exit;
}

// Helper function to get medicine price
function getMedicinePrice($name) {
    switch (strtolower(trim($name))) {
        case 'paracetamol': return 120;
        case 'bioflu': return 180;
        case 'neozep': return 150;
        case 'ibuprofen': return 210;
        case 'amoxicillin': return 250;
        default: return 100;
    }
}

// Fetch all selected medicines
$cart_items = [];
$subtotal = 0;
$ids = implode(',', $selected_ids);
$res = mysqli_query($conn, "SELECT * FROM medicines WHERE id IN ($ids)");
if ($res) {
    while ($row = mysqli_fetch_assoc($res)) {
        $row['quantity'] = $_SESSION['cart'][$row['id']];
        $row['price'] = (isset($row['price']) && floatval($row['price']) > 0) ? floatval($row['price']) : getMedicinePrice($row['name']);
        $row['row_total'] = $row['price'] * $row['quantity'];
        $subtotal += $row['row_total'];
        $cart_items[] = $row;
    }
}

$total_qty = 0;
foreach ($cart_items as $item) {
    $total_qty += intval($item['quantity']);
}

$shipping_fee = ($subtotal >= 1000 || $total_qty >= 20) ? 0 : 75;
$grand_total = $subtotal + $shipping_fee;

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullname = trim(mysqli_real_escape_string($conn, $_POST['fullname']));
    $address = trim(mysqli_real_escape_string($conn, $_POST['address']));
    $contact = trim(mysqli_real_escape_string($conn, $_POST['contact_number']));
    $notes = isset($_POST['notes']) ? trim(mysqli_real_escape_string($conn, $_POST['notes'])) : '';

    if (empty($fullname) || empty($address) || empty($contact)) {
        $error = "Recipient billing name, address and contact details are required.";
    } else {
        // Recalculate shipping fee based on final POST address
        if ($subtotal >= 1000 || $total_qty >= 20) {
            $shipping_fee = 0;
        } else {
            $addr_lower = strtolower($address);
            $near_keywords = ['manila', 'bulacan', 'hagonoy', 'sta. cruz', 'sta cruz', 'mayhaligue', 'halang', 'san agustin', 'parong-parong', 'parong parong'];
            $is_near = false;
            foreach ($near_keywords as $keyword) {
                if (strpos($addr_lower, $keyword) !== false) {
                    $is_near = true;
                    break;
                }
            }
            $shipping_fee = $is_near ? 75 : 150;
        }
        $grand_total = $subtotal + $shipping_fee;

        // Place an order for each item in the cart!
        $db_success = true;
        foreach ($cart_items as $item) {
            $inserted_notes = $notes;
            if ($shipping_fee == 0) {
                $inserted_notes .= " [FREE Delivery Promo]";
            } else {
                $inserted_notes .= " [Shipping: ₱" . $shipping_fee . "]";
            }
            
            $med_id = $item['id'];
            $qty = $item['quantity'];
            
            // Subtract stock
            $new_stock = max(0, $item['stock'] - $qty);
            $update_stock = "UPDATE medicines SET stock = $new_stock WHERE id = $med_id";
            mysqli_query($conn, $update_stock);

            $insert_query = "INSERT INTO orders (user_id, fullname, address, contact_number, medicine_id, quantity, notes, status) 
                             VALUES ({$_SESSION['user_id']}, '$fullname', '$address', '$contact', $med_id, $qty, '$inserted_notes', 'Pending')";
            
            if (!mysqli_query($conn, $insert_query)) {
                $db_success = false;
                $error = "Encountered a database failure while processing order item: " . mysqli_error($conn);
                break;
            }
        }

        if ($db_success) {
            // ONLY remove the checked/ordered items from the cart!
            foreach ($selected_ids as $med_id) {
                unset($_SESSION['cart'][$med_id]);
                if (isset($_SESSION['selected_items']) && ($key = array_search($med_id, $_SESSION['selected_items'])) !== false) {
                    unset($_SESSION['selected_items'][$key]);
                }
            }
            $_SESSION['selected_items'] = array_values($_SESSION['selected_items']);
            $_SESSION['flash_success'] = "Purchase Orders placed successfully! Total Paid: ₱" . number_format($grand_total, 2) . " (Subtotal: ₱" . number_format($subtotal, 2) . ", Shipping: " . ($shipping_fee === 0 ? "FREE" : "₱" . $shipping_fee) . ")";
            header("Location: my_inquiries.php#orders");
            exit;
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Wholesale Checkout - PrimeCare</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
</head>
<body>
    <nav class="premium-capsule-nav">
        <div class="brand" style="cursor:pointer" onclick="window.location.href='../index.php'">
            <div class="ppd-capsule-logo">
                <span>ppd</span>
            </div>
        </div>
        <ul class="nav-links">
            <li><a href="../index.php">Home</a></li>
            <li><a href="home.php">Available Medicine</a></li>
            <li><a href="my_inquiries.php">My Inquiries</a></li>
            <li><a href="my_orders.php">My Orders</a></li>
            <li>
                <a href="cart.php" title="Cart" class="nav-link-active-yellow" style="display: inline-flex; align-items: center; vertical-align: middle;">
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

    <main class="container" style="max-width: 900px">
        <div style="margin-bottom: 1.5rem">
            <a href="cart.php" style="font-weight: 600;">&larr; Return to Shopping Cart</a>
        </div>

        <?php if (!empty($error)): ?>
            <div class="alert alert-danger"><?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>

        <h1 style="font-size:2rem; margin-bottom:1.5rem">Wholesale Checkout</h1>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:2rem; align-items:start">
            <div style="background:#fff; border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:1.5rem">
                <h3 style="font-size:1.25rem; color:var(--primary-dark); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1.25rem">Wholesale Institutional Delivery Details</h3>
                
                <form action="checkout.php" method="POST" style="display:grid; gap:1rem">
                    <div class="form-group">
                        <label class="form-label" style="font-weight:700">Recipient Institutional Name</label>
                        <input type="text" name="fullname" value="<?php echo htmlspecialchars($_SESSION['fullname']); ?>" required style="padding:0.6rem; border:1px solid var(--border-color); border-radius:4px; font-size:0.9rem; width:100%">
                    </div>

                    <div class="form-group">
                        <label class="form-label" style="font-weight:700">Contact Number</label>
                        <input type="text" name="contact_number" placeholder="e.g. 0917-XXX-XXXX" required style="padding:0.6rem; border:1px solid var(--border-color); border-radius:4px; font-size:0.9rem; width:100%">
                    </div>

                    <div class="form-group">
                        <label class="form-label" style="font-weight:700">Complete Delivery Address</label>
                        <textarea name="address" rows="3" placeholder="Complete hospital, clinic building, floor, zone details..." required style="padding:0.6rem; border:1px solid var(--border-color); border-radius:4px; font-size:0.9rem; resize:vertical; width:100%"></textarea>
                    </div>

                    <div class="form-group">
                        <label class="form-label" style="font-weight:500">Optional Dispatch Particulars</label>
                        <input type="text" name="notes" placeholder="e.g. Deliver during business shift, keep in cold vaults" style="padding:0.6rem; border:1px solid var(--border-color); border-radius:4px; font-size:0.9rem; width:100%">
                    </div>

                    <button type="submit" class="btn btn-primary" style="background:#10b981; border-color:#10b981; padding:0.8rem; font-size:1rem; margin-top:0.5rem; border-radius:4px; color:#fff; font-weight:700">
                        Place Wholesale Cargo Order &raquo;
                    </button>
                </form>
            </div>

            <div style="display:grid; gap:1.25rem">
                <div style="background:#fff; border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:1.5rem">
                    <h3 style="font-size:1.25rem; color:var(--primary-dark); border-bottom:1px solid var(--border-color); padding-bottom:0.5rem; margin-bottom:1rem">Order Summary</h3>
                    
                    <div style="display:grid; gap:0.75rem; margin-bottom:1.25rem">
                        <?php foreach ($cart_items as $item): ?>
                            <div style="display:flex; justify-content:space-between; font-size:0.9rem">
                                <span style="font-weight:500"><?php echo htmlspecialchars($item['name']); ?> <span style="font-size:0.75rem; color:var(--text-muted)">(&times;<?php echo $item['quantity']; ?> Bxs)</span></span>
                                <span style="font-weight:600">₱<?php echo number_format($item['row_total']); ?></span>
                            </div>
                        <?php endforeach; ?>
                    </div>

                    <hr style="border:0; border-top:1px solid var(--border-color); margin-bottom:1rem">

                    <div style="display:flex; justify-content:space-between; font-size:0.95rem; margin-bottom:0.35rem">
                        <span style="color:var(--text-muted)">Subtotal:</span>
                        <span style="font-weight:600">₱<?php echo number_format($subtotal); ?></span>
                    </div>

                    <div style="display:flex; justify-content:space-between; font-size:0.95rem; margin-bottom:0.75rem">
                        <span style="color:var(--text-muted)">Shipping Fee:</span>
                        <span id="checkoutShippingFee" style="font-weight:600; color:<?php echo $shipping_fee === 0 ? 'var(--success-color)' : 'inherit'; ?>">
                            <?php echo $shipping_fee === 0 ? "FREE" : "₱" . number_format($shipping_fee); ?>
                        </span>
                    </div>

                    <div style="display:flex; justify-content:space-between; font-size:1.15rem; font-weight:800; border-top:1px solid var(--border-color); padding-top:0.75rem">
                        <span>Grand Total:</span>
                        <span id="checkoutGrandTotal" style="color:var(--primary-dark)">₱<?php echo number_format($grand_total); ?></span>
                    </div>

                    <div id="shippingInfoBox" style="font-size:0.78rem; color:#1e3a8a; background:#eff6ff; padding:12px; border-radius:6px; border:1px solid #bfdbfe; margin-top:15px; line-height:1.4">
                        <strong style="color:#1d4ed8; display:block; margin-bottom:4px">📍 Dynamic Cargo Shipping Rates:</strong>
                        • <strong>Near Hubs (₱75.00)</strong>: Manila & Bulacan zones (Mayhaligue Manila or Hagonoy Bulacan).<br>
                        • <strong>Far Hubs (₱150.00)</strong>: All other delivery locations.<br>
                        • <strong>Free Bulk Promo</strong>: Orders with <strong>20+ Boxes</strong> or subtotals of <strong>₱1,000+</strong> qualify for <strong>FREE shipping</strong>!
                    </div>
                </div>
            </div>
        </div>
    </main>

    <footer class="footer">
        <p>&copy; 2026 PrimeCare Pharmaceutical Distributors. Managed System Portal.</p>
    </footer>

    <script>
        document.addEventListener("DOMContentLoaded", function() {
            const addressArea = document.querySelector('textarea[name="address"]');
            const shippingFeeSpan = document.getElementById("checkoutShippingFee");
            const grandTotalSpan = document.getElementById("checkoutGrandTotal");
            
            if (addressArea && shippingFeeSpan && grandTotalSpan) {
                const subtotal = <?php echo floatval($subtotal); ?>;
                const totalQty = <?php echo intval($total_qty); ?>;
                
                function updateShipping() {
                    let shipping = 75;
                    if (subtotal >= 1000 || totalQty >= 20) {
                        shipping = 0;
                    } else {
                        const text = addressArea.value.toLowerCase();
                        if (text.trim() === '') {
                            shipping = 75; // standard starting near-rate display prior to entry
                        } else {
                            const nearKeywords = ['manila', 'bulacan', 'hagonoy', 'sta. cruz', 'sta cruz', 'mayhaligue', 'halang', 'san agustin', 'parong-parong', 'parong parong'];
                            let isNear = false;
                            for (let kw of nearKeywords) {
                                if (text.includes(kw)) {
                                    isNear = true;
                                    break;
                                }
                            }
                            shipping = isNear ? 75 : 150;
                        }
                    }
                    
                    if (shipping === 0) {
                        shippingFeeSpan.textContent = "FREE";
                        shippingFeeSpan.style.color = "var(--success-color)";
                    } else {
                        shippingFeeSpan.textContent = "₱" + shipping.toFixed(2);
                        shippingFeeSpan.style.color = "inherit";
                    }
                    
                    const grandTotal = subtotal + shipping;
                    grandTotalSpan.textContent = "₱" + grandTotal.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
                }
                
                addressArea.addEventListener("input", updateShipping);
                updateShipping(); // Initial trigger on page load
            }
        });
    </script>
</body>
</html>
