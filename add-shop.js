const supabaseUrl = "https://somnyukykgxnyffwwtod.supabase.co";
const supabaseKey = "sb_publishable_PB1onvTmg4zRqzS4uO4RBw_xTxTqzTQ";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

const shopForm = document.getElementById("shopForm");
const phoneInput = document.getElementById("phone");

// Check login and fetch registered mobile number
async function loadUserDetails() {
    const { data: { user }, error } =
        await supabaseClient.auth.getUser();

    if (error || !user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    const phone = user.user_metadata?.phone_number;

    if (!phone) {
        alert("Registered mobile number not found. Please contact support.");
        return;
    }

    phoneInput.value = phone;
}

loadUserDetails();

// Save shop
shopForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    const shopName = document.getElementById("shopName").value.trim();
    const address = document.getElementById("address").value.trim();
    const phone = user.user_metadata?.phone_number;

    if (!phone || phoneInput.value !== phone) {
        alert("Registered mobile number cannot be changed.");
        return;
    }

    const { error } = await supabaseClient
        .from("shops")
        .insert([{
            owner_id: user.id,
            shop_name: shopName,
            address: address,
            phone_no: phone
        }]);

    if (error) {
        alert(error.message);
        console.log(error);
        return;
    }

    alert("Shop added successfully!");
    window.location.href = "dashboard.html";
});