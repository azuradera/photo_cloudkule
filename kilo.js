// ------------------------------
// Konfigurasi Supabase
// ------------------------------
const supabaseUrl = "https://wmtjbrpvnuapijjnmbwt.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndtdGpicnB2bnVhcGlqam5tYnd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1MDA4NzcsImV4cCI6MjA3ODA3Njg3N30.spviwgTzMsrnBrJWAsoHb4FHWoMioVphC2Cks3SGwlY";
const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
console.log("✅ Supabase initialized");

// ------------------------------
// Elemen DOM
// ------------------------------
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const logoutBtn = document.getElementById("logoutBtn");
const uploadBtn = document.getElementById("uploadBtn");

// ------------------------------
// Utility: tampilkan notifikasi halus
// ------------------------------
function showNotif(message, type = "info") {
  let notif = document.getElementById("notif");
  if (!notif) {
    notif = document.createElement("div");
    notif.id = "notif";
    notif.style.position = "fixed";
    notif.style.top = "20px";
    notif.style.left = "50%";
    notif.style.transform = "translateX(-50%)";
    notif.style.padding = "10px 20px";
    notif.style.borderRadius = "8px";
    notif.style.color = "white";
    notif.style.fontWeight = "bold";
    notif.style.zIndex = "9999";
    document.body.appendChild(notif);
  }

  notif.style.background =
    type === "error"
      ? "rgba(255, 0, 0, 0.8)"
      : type === "success"
      ? "rgba(0, 150, 0, 0.8)"
      : "rgba(0, 0, 0, 0.7)";

  notif.innerText = message;
  notif.style.display = "block";

  // sembunyikan otomatis 3 detik
  setTimeout(() => {
    notif.style.display = "none";
  }, 3000);
}

// ------------------------------
// Fungsi Login
// ------------------------------
loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error(error);
    return showNotif("❌ Login gagal: " + error.message, "error");
  }
  showNotif("✅ Login berhasil!", "success");
  showUpload(email);
});

// ------------------------------
// Fungsi Daftar
// ------------------------------
registerBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    console.error(error);
    showNotif("❌ Gagal daftar: " + error.message, "error");
  } else {
    showNotif("✅ Registrasi berhasil! Silakan login.", "success");
  }
});

// ------------------------------
// Fungsi Logout
// ------------------------------
logoutBtn.addEventListener("click", async () => {
  await supabase.auth.signOut();
  document.getElementById("auth-section").style.display = "block";
  document.getElementById("upload-section").style.display = "none";
  showNotif("👋 Kamu sudah logout.");
});

// ------------------------------
// Fungsi Upload Foto
// ------------------------------
uploadBtn.addEventListener("click", async () => {
  const file = document.getElementById("photoInput").files[0];
  if (!file) return alert("Pilih file terlebih dahulu!");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return alert("Kamu harus login dulu!");

  // 🔹 Bersihkan nama file dari karakter ilegal
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${user.id}/${Date.now()}_${safeFileName}`;

  // Upload ke bucket storage
  const { error: uploadError } = await supabase.storage.from("photos").upload(filePath, file);
  if (uploadError) return alert("Gagal upload: " + uploadError.message);

  // Simpan metadata ke tabel photokule
  const { error: insertError } = await supabase
    .from("photokule")
    .insert([{ user_id: user.id, file_path: filePath, file_name: file.name }]);

  if (insertError) return alert("Metadata gagal disimpan: " + insertError.message);

  alert("Upload sukses!");
});

// ------------------------------
// Tampilan setelah login
// ------------------------------
function showUpload(email) {
  document.getElementById("auth-section").style.display = "none";
  document.getElementById("upload-section").style.display = "block";
  document.getElementById("welcome").innerHTML = `Selamat datang, ${email}`;
}

// ------------------------------
// Cek sesi login saat load
// ------------------------------
supabase.auth.getSession().then(({ data: { session } }) => {
  if (session) showUpload(session.user.email);
});