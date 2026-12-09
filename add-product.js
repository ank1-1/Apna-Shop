// 1. Supabase connection

const supabaseUrl = "https://somnyukykgxnyffwwtod.supabase.co";
const supabaseKey = "sb_publishable_PB1onvTmg4zRqzS4uO4RBw_xTxTqzTQ";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// 2. URL se Shop ID lena

const params = new URLSearchParams(window.location.search);
const shopId = params.get("shop_id");


// 3. Product form select karna

const productForm = document.getElementById("productForm");


// 4. Form submit hone par

productForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // Product details lena

    const productName = document.getElementById("productName").value;
    const price = document.getElementById("price").value;
    const photo = document.getElementById("productPhoto").files[0];


    // 5. Login check

    const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }


    // 6. Shop ID check

    if (!shopId) {
        alert("Shop ID missing!");
        return;
    }


    // 7. Photo check

    if (!photo) {
        alert("Please select a product photo!");
        return;
    }


    // 8. Unique photo name banana

    const fileName = `${user.id}/${Date.now()}_${photo.name}`;


    // 9. Storage mein photo upload karna

    const { data: uploadData, error: uploadError } =
        await supabaseClient
            .storage
            .from("product-photos")
            .upload(fileName, photo);

    if (uploadError) {
        alert(uploadError.message);
        return;
    }


    // 10. Photo ka public URL lena

    const { data: publicUrlData } = supabaseClient
        .storage
        .from("product-photos")
        .getPublicUrl(fileName);

    const photoUrl = publicUrlData.publicUrl;


    // 11. Product database mein save karna

    const { data, error } = await supabaseClient
        .from("products")
        .insert([
            {
                shop_id: shopId,
                product_name: productName,
                price: Number(price),
                photo_url: photoUrl
            }
        ])
        .select();

    if (error) {
        alert(error.message);
        return;
    }


    // 12. Success message

    alert("Product added successfully!");

    console.log(data);

});