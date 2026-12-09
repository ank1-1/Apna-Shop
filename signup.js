const supabaseUrl = "https://somnyukykgxnyffwwtod.supabase.co";
const supabaseKey = "sb_publishable_PB1onvTmg4zRqzS4uO4RBw_xTxTqzTQ";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;

    // Validate Indian mobile number
    const phonePattern = /^[6-9][0-9]{9}$/;

    if (!phonePattern.test(phone)) {
        alert("Please enter a valid 10-digit Indian mobile number.");
        return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                phone_number: phone
            }
        }
    });

    if (error) {
        alert(error.message);
        console.log(error);
        return;
    }

    if (data.session) {
        alert("Registration successful!");
        window.location.href = "dashboard.html";
    } else {
        alert("Registration successful! Please verify your email before login.");
        window.location.href = "login.html";
    }
});