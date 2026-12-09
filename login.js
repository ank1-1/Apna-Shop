const supabaseUrl = "https://somnyukykgxnyffwwtod.supabase.co";
const supabaseKey = "sb_publishable_PB1onvTmg4zRqzS4uO4RBw_xTxTqzTQ";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

const loginForm = document.getElementById("loginForm");


// Already logged in? Go to dashboard

async function checkExistingSession() {

    const { data: { session } } =
        await supabaseClient.auth.getSession();

    if (session) {
        window.location.href = "dashboard.html";
    }
}

checkExistingSession();


// LOGIN

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert(error.message);
        return;
    }

    alert("Login successful!");

    window.location.href = "dashboard.html";

});