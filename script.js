// SUPABASE CONNECTION

const supabaseUrl = "https://somnyukykgxnyffwwtod.supabase.co";
const supabaseKey = "sb_publishable_PB1onvTmg4zRqzS4uO4RBw_xTxTqzTQ";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// HTML ELEMENTS

const shopList = document.getElementById("shopList");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");

const authLinks = document.getElementById("authLinks");
const userLinks = document.getElementById("userLinks");
const logoutBtn = document.getElementById("logoutBtn");

let allShops = [];


// LOGIN STATUS UI

function updateAuthUI(session) {

    if (session) {
        authLinks.style.display = "none";
        userLinks.style.display = "flex";
    } else {
        authLinks.style.display = "flex";
        userLinks.style.display = "none";
    }
}


// CHECK EXISTING LOGIN

async function checkLoginStatus() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.log(error);
        return;
    }

    updateAuthUI(data.session);
}


// LISTEN FOR LOGIN / LOGOUT

supabaseClient.auth.onAuthStateChange(
    function(event, session) {
        updateAuthUI(session);
    }
);


// LOGOUT

logoutBtn.addEventListener("click", async function() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    alert("Logout successful!");

});


// LOAD ALL SHOPS

async function loadShops() {

    const { data: shops, error } = await supabaseClient
        .from("shops")
        .select("id, shop_name, address")
        .order("created_at", { ascending: false });

    if (error) {
        console.log(error);
        shopList.textContent = "Unable to load shops.";
        return;
    }

    allShops = shops || [];

    displayShops(allShops);
}


// DISPLAY SHOPS

function displayShops(shops) {

    shopList.innerHTML = "";

    if (shops.length === 0) {
        shopList.textContent = "No shops found.";
        return;
    }

    shops.forEach(function(shop) {

        const card = document.createElement("div");
        card.className = "shop-card";

        const heading = document.createElement("h3");
        heading.textContent = shop.shop_name;

        const address = document.createElement("p");
        address.textContent =
            shop.address || "Address not available";

        const button = document.createElement("button");
        button.textContent = "Explore Shop";

        button.addEventListener("click", function() {
            window.location.href = `shop.html?id=${shop.id}`;
        });

        card.appendChild(heading);
        card.appendChild(address);
        card.appendChild(button);

        shopList.appendChild(card);

    });
}


// SEARCH SHOPS

searchInput.addEventListener("input", function() {

    const searchText =
        searchInput.value.toLowerCase().trim();

    const filteredShops = allShops.filter(function(shop) {

        const details =
            `${shop.shop_name} ${shop.address || ""}`.toLowerCase();

        return details.includes(searchText);

    });

    displayShops(filteredShops);

});


// CLEAR SEARCH

clearSearch.addEventListener("click", function() {

    searchInput.value = "";

    displayShops(allShops);

});


// START

checkLoginStatus();
loadShops();