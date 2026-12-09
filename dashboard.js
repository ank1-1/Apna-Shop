// SUPABASE CONNECTION

const supabaseUrl = "https://somnyukykgxnyffwwtod.supabase.co";
const supabaseKey = "sb_publishable_PB1onvTmg4zRqzS4uO4RBw_xTxTqzTQ";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// BUTTONS

const addShopBtn = document.getElementById("addShopBtn");
const logoutBtn = document.getElementById("logoutBtn");


// AUTHENTICATION CHECK

async function checkUser() {

    const { data: { user }, error } =
        await supabaseClient.auth.getUser();

    if (error || !user) {
        window.location.href = "login.html";
        return null;
    }

    return user;
}


// ADD SHOP BUTTON

addShopBtn.addEventListener("click", function() {
    window.location.href = "add-shop.html";
});


// LOAD MY SHOPS

async function loadMyShops() {

    const user = await checkUser();

    if (!user) return;

    const { data: shops, error } = await supabaseClient
        .from("shops")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.log(error);
        document.getElementById("myShops").textContent =
            "Unable to load your shops.";
        return;
    }

    const myShops = document.getElementById("myShops");

    myShops.innerHTML = "";

    if (!shops || shops.length === 0) {
        myShops.textContent =
            "You have not added any shop yet.";
        return;
    }

    shops.forEach(function(shop) {

        const shopCard = document.createElement("div");
        shopCard.className = "shop-card";

        const heading = document.createElement("h3");
        heading.textContent = shop.shop_name;

        const address = document.createElement("p");
        address.textContent = shop.address;

        const phone = document.createElement("p");
        phone.textContent = shop.phone_no;

        const viewLink = document.createElement("a");
        viewLink.href = `shop.html?id=${shop.id}`;
        viewLink.textContent = "View Shop";

        const addProductLink = document.createElement("a");
        addProductLink.href =
            `add-product.html?shop_id=${shop.id}`;
        addProductLink.textContent = "Add Product";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit Shop";

        editBtn.addEventListener("click", function() {
            editShop(shop, user);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete Shop";

        deleteBtn.addEventListener("click", function() {
            deleteShop(shop.id);
        });

        shopCard.appendChild(heading);
        shopCard.appendChild(address);
        shopCard.appendChild(phone);
        shopCard.appendChild(viewLink);
        shopCard.appendChild(document.createTextNode(" "));
        shopCard.appendChild(addProductLink);
        shopCard.appendChild(document.createElement("br"));
        shopCard.appendChild(editBtn);
        shopCard.appendChild(deleteBtn);

        myShops.appendChild(shopCard);

    });
}


// EDIT SHOP

async function editShop(shop, user) {

    const newName = prompt(
        "Enter Shop Name:",
        shop.shop_name
    );

    if (newName === null) return;

    const newAddress = prompt(
        "Enter Shop Address:",
        shop.address
    );

    if (newAddress === null) return;

    const newPhone = prompt(
        "Enter Phone Number:",
        shop.phone_no
    );

    if (newPhone === null) return;

    if (!newName.trim() || !newAddress.trim()) {
        alert("Shop name and address cannot be empty.");
        return;
    }

    const { error } = await supabaseClient
        .from("shops")
        .update({
            shop_name: newName.trim(),
            address: newAddress.trim(),
            phone_no: newPhone.trim()
        })
        .eq("id", shop.id);

    if (error) {
        alert(error.message);
        return;
    }

    alert("Shop details updated successfully!");

    const changePhoto = confirm(
        "Do you want to change shop photo?"
    );

    if (changePhoto) {

        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/*";

        fileInput.addEventListener("change", async function() {

            const file = fileInput.files[0];

            if (!file) return;

            const filePath =
                `${user.id}/${Date.now()}-${file.name}`;

            const { error: uploadError } = await supabaseClient
                .storage
                .from("shop-photos")
                .upload(filePath, file);

            if (uploadError) {
                alert(uploadError.message);
                return;
            }

            const { data } = supabaseClient
                .storage
                .from("shop-photos")
                .getPublicUrl(filePath);

            const { error: photoError } = await supabaseClient
                .from("shops")
                .update({
                    photo_url: data.publicUrl
                })
                .eq("id", shop.id);

            if (photoError) {
                alert(photoError.message);
                return;
            }

            alert("Shop photo updated successfully!");

            loadMyShops();

        });

        fileInput.click();

    } else {

        loadMyShops();

    }
}


// DELETE SHOP

async function deleteShop(shopId) {

    const confirmDelete = confirm(
        "Are you sure? This will delete your shop and all its products."
    );

    if (!confirmDelete) return;

    const { error: productError } = await supabaseClient
        .from("products")
        .delete()
        .eq("shop_id", shopId);

    if (productError) {
        alert(productError.message);
        return;
    }

    const { error: shopError } = await supabaseClient
        .from("shops")
        .delete()
        .eq("id", shopId);

    if (shopError) {
        alert(shopError.message);
        return;
    }

    alert("Shop deleted successfully!");

    loadMyShops();
}


// LOGOUT

logoutBtn.addEventListener("click", async function() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    alert("Logout successful!");

    window.location.href = "index.html";

});


// START

loadMyShops();