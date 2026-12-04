/* =====================
   DIGITAL CLOCK
===================== */

function updateClock() {

    const now = new Date();

    const currentTime = now.toLocaleTimeString("id-ID", {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });

    const currentDate = now.toLocaleDateString("id-ID", {
        timeZone: "Asia/Makassar",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    document.getElementById("clock").textContent = currentTime;
    document.getElementById("date").textContent = currentDate;
}

updateClock();
setInterval(updateClock, 1000);


/* =====================
   INTERACTIVE CALENDAR
===================== */

const calendarElement = document.getElementById("calendar");
const monthYearElement = document.getElementById("monthYear");

const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");

const today = new Date();

let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

const monthNames = [
    "Januari", "Februari", "Maret",
    "April", "Mei", "Juni",
    "Juli", "Agustus", "September",
    "Oktober", "November", "Desember"
];

const dayNames = [
    "Min", "Sen", "Sel", "Rab",
    "Kam", "Jum", "Sab"
];

function renderCalendar() {

    calendarElement.innerHTML = "";

    monthYearElement.textContent =
        monthNames[currentMonth] + " " + currentYear;

    // Nama hari
    dayNames.forEach(day => {

        const dayElement = document.createElement("div");

        dayElement.className = "calendar-weekday";
        dayElement.textContent = day;

        calendarElement.appendChild(dayElement);
    });

    // Hari pertama bulan
    const firstDay = new Date(
        currentYear,
        currentMonth,
        1
    ).getDay();

    // Total hari dalam bulan
    const totalDays = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    // Kolom kosong
    for (let i = 0; i < firstDay; i++) {

        const emptyElement = document.createElement("div");

        emptyElement.className = "calendar-day empty";

        calendarElement.appendChild(emptyElement);
    }

    // Tanggal kalender
    for (let day = 1; day <= totalDays; day++) {

        const dayElement = document.createElement("div");

        dayElement.className = "calendar-day";
        dayElement.textContent = day;

        // Highlight hari ini
        if (
            day === today.getDate() &&
            currentMonth === today.getMonth() &&
            currentYear === today.getFullYear()
        ) {
            dayElement.classList.add("today");
        }

        calendarElement.appendChild(dayElement);
    }
}


// Tombol bulan sebelumnya
prevMonthButton.addEventListener("click", () => {

    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    renderCalendar();
});


// Tombol bulan berikutnya
nextMonthButton.addEventListener("click", () => {

    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    renderCalendar();
});


// Jalankan kalender pertama kali
renderCalendar();


// ==========================
// NOTES FEATURE
// ==========================

const noteInput = document.getElementById("noteInput");
const addNoteButton = document.getElementById("addNote");
const notesList = document.getElementById("notesList");

// Ambil catatan dari localStorage
/** @type {string[]} */
let notes = JSON.parse(localStorage.getItem("ambaNotes")) || [];

// Tampilkan semua catatan
function displayNotes() {
    notesList.innerHTML = "";

    notes.forEach((note, index) => {
        const noteItem = document.createElement("div");
        noteItem.className = "note-item";

        const noteText = document.createElement("p");
        noteText.textContent = note;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Hapus";
        deleteButton.className = "delete-note";

        deleteButton.addEventListener("click", function () {
            notes.splice(index, 1);
            saveNotes();
        });

        noteItem.appendChild(noteText);
        noteItem.appendChild(deleteButton);

        notesList.appendChild(noteItem);
    });
}

// Simpan catatan
function saveNotes() {
    localStorage.setItem("ambaNotes", JSON.stringify(notes));
    displayNotes();
}

// Tambahkan catatan baru
addNoteButton.addEventListener("click", function () {
    const noteText = noteInput.value.trim();

    if (noteText === "") {
        alert("Catatan tidak boleh kosong!");
        return;
    }

    notes.push(noteText);
    saveNotes();

    noteInput.value = "";
});

// Tampilkan catatan saat halaman dibuka
displayNotes();


/* ==========================
   TO-DO LIST FEATURE
========================== */

const todoInput = document.getElementById("todoInput");
const addTodoButton = document.getElementById("addTodo");
const todoList = document.getElementById("todoList");

/** @type {{ text: string, completed: boolean }[]} */
let todos = JSON.parse(localStorage.getItem("ambaTodos")) || [];

// Menampilkan semua tugas
function displayTodos() {
    todoList.innerHTML = "";

    todos.forEach((todo, index) => {
        const todoItem = document.createElement("div");
        todoItem.className = "todo-item";

        if (todo.completed) {
            todoItem.classList.add("completed");
        }

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "todo-checkbox";
        checkbox.checked = todo.completed;

        checkbox.addEventListener("change", function () {
            todos[index].completed = checkbox.checked;
            saveTodos();
        });

        // Teks tugas
        const todoText = document.createElement("span");
        todoText.textContent = todo.text;

        // Tombol hapus
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Hapus";
        deleteButton.className = "delete-todo";

        deleteButton.addEventListener("click", function () {
            todos.splice(index, 1);
            saveTodos();
        });

        todoItem.appendChild(checkbox);
        todoItem.appendChild(todoText);
        todoItem.appendChild(deleteButton);

        todoList.appendChild(todoItem);
    });
}

// Menyimpan tugas
function saveTodos() {
    localStorage.setItem("ambaTodos", JSON.stringify(todos));
    displayTodos();
}

// Menambahkan tugas
function addTodo() {
    const task = todoInput.value.trim();

    if (task === "") {
        alert("Tugas tidak boleh kosong!");
        return;
    }

    todos.push({
        text: task,
        completed: false
    });

    saveTodos();
    todoInput.value = "";
}

// Klik tombol Tambah
addTodoButton.addEventListener("click", addTodo);

// Tekan Enter untuk menambahkan tugas
todoInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addTodo();
    }
});

// Tampilkan tugas saat halaman dibuka
displayTodos();


/* =========================
   AMBABOARD - POSTS FEATURE
========================= */

const postForm = document.getElementById("postForm");
const postImage = document.getElementById("postImage");
const postCaption = document.getElementById("postCaption");
const postVisibility = document.getElementById("postVisibility");
const ownerPostsList = document.getElementById("ownerPostsList");

// Ambil postingan tersimpan
let posts = [];

try {
    const savedPosts = JSON.parse(
        localStorage.getItem("ambaPosts")
    );

    if (Array.isArray(savedPosts)) {
        posts = savedPosts.filter(post =>
            post &&
            typeof post.image === "string" &&
            typeof post.caption === "string"
        );
    }
} catch (error) {
    console.error("Gagal membaca postingan:", error);
}

// Simpan postingan
function savePosts() {
    try {
        localStorage.setItem(
            "ambaPosts",
            JSON.stringify(posts)
        );
        return true;
    } catch (error) {
        alert("Penyimpanan penuh atau tidak tersedia. Coba gunakan foto yang lebih kecil.");
        console.error("Gagal menyimpan postingan:", error);
        return false;
    }
}

// Tampilkan postingan Owner
function displayOwnerPosts() {
    ownerPostsList.innerHTML = "";

    if (posts.length === 0) {
        ownerPostsList.textContent =
            "Belum ada postingan.";
        return;
    }

    posts.forEach((post, index) => {
        const postCard = document.createElement("div");
        postCard.className = "owner-post";

        const image = document.createElement("img");
        image.src = post.image;
        image.alt = "Foto postingan";

        const caption = document.createElement("p");
        caption.textContent = post.caption;

        const date = document.createElement("small");
        date.textContent = post.date;

        const visibility = document.createElement("span");
        visibility.className = "post-visibility";
        visibility.textContent =
            post.visibility === "public"
                ? "🌐 PUBLIC"
                : "🔒 PRIVATE";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Hapus";
        deleteButton.className = "delete-note";

        deleteButton.addEventListener("click", () => {
            const confirmation = confirm(
                "Yakin ingin menghapus postingan ini?"
            );

            if (!confirmation) return;

            const removedPost = posts.splice(index, 1)[0];

            if (savePosts()) {
                displayOwnerPosts();
            } else {
                posts.splice(index, 0, removedPost);
            }
        });

        postCard.appendChild(image);
        postCard.appendChild(caption);
        postCard.appendChild(date);
        postCard.appendChild(document.createElement("br"));
        postCard.appendChild(visibility);
        postCard.appendChild(document.createElement("br"));
        postCard.appendChild(deleteButton);

        ownerPostsList.appendChild(postCard);
    });
}


/* =========================
   AMBABOARD PHOTO CROPPER
========================= */

const cropEditor = document.getElementById("cropEditor");
const cropCanvas = document.getElementById("cropCanvas");
const cropRatio = document.getElementById("cropRatio");
const cropZoom = document.getElementById("cropZoom");
const applyCrop = document.getElementById("applyCrop");
const cropStatus = document.getElementById("cropStatus");

const cropContext = cropCanvas.getContext("2d");

let cropSourceImage = null;
let croppedImageData = "";

let cropZoomValue = 1;
let cropOffsetX = 0;
let cropOffsetY = 0;

let isDragging = false;
let lastPointerX = 0;
let lastPointerY = 0;

function setCropRatio() {
    const ratios = {
        "1:1": 1,
        "4:5": 5 / 4,
        "16:9": 9 / 16
    };

    cropCanvas.width = 900;
    cropCanvas.height = Math.round(
        900 * ratios[cropRatio.value]
    );

    cropOffsetX = 0;
    cropOffsetY = 0;

    drawCropPreview();
}

function drawCropPreview() {
    if (!cropSourceImage) return;

    const canvasWidth = cropCanvas.width;
    const canvasHeight = cropCanvas.height;

    const baseScale = Math.max(
        canvasWidth / cropSourceImage.naturalWidth,
        canvasHeight / cropSourceImage.naturalHeight
    );

    const scale = baseScale * cropZoomValue;

    const imageWidth = cropSourceImage.naturalWidth * scale;
    const imageHeight = cropSourceImage.naturalHeight * scale;

    const maxOffsetX = (imageWidth - canvasWidth) / 2;
    const maxOffsetY = (imageHeight - canvasHeight) / 2;

    cropOffsetX = Math.max(
        -maxOffsetX,
        Math.min(maxOffsetX, cropOffsetX)
    );

    cropOffsetY = Math.max(
        -maxOffsetY,
        Math.min(maxOffsetY, cropOffsetY)
    );

    const x = (canvasWidth - imageWidth) / 2 + cropOffsetX;
    const y = (canvasHeight - imageHeight) / 2 + cropOffsetY;

    cropContext.clearRect(0, 0, canvasWidth, canvasHeight);

    cropContext.drawImage(
        cropSourceImage,
        x,
        y,
        imageWidth,
        imageHeight
    );
}

// Pilih foto
postImage.addEventListener("change", function() {
    croppedImageData = "";
    cropSourceImage = null;

    cropEditor.hidden = true;
    cropStatus.textContent = "";

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar.");
        this.value = "";
        return;
    }

    if (file.size > 3 * 1024 * 1024) {
        alert("Ukuran foto maksimal 3 MB.");
        this.value = "";
        return;
    }

    const imageURL = URL.createObjectURL(file);
    const image = new Image();

    image.onload = function() {
        cropSourceImage = image;

        cropZoomValue = 1;
        cropZoom.value = 1;

        cropEditor.hidden = false;

        setCropRatio();

        URL.revokeObjectURL(imageURL);
    };

    image.onerror = function() {
        URL.revokeObjectURL(imageURL);
        alert("Foto gagal dibuka.");
        postImage.value = "";
    };

    image.src = imageURL;
});

// Ganti rasio
cropRatio.addEventListener("change", function() {
    croppedImageData = "";
    cropStatus.textContent = "";
    setCropRatio();
});

// Zoom
cropZoom.addEventListener("input", function() {
    cropZoomValue = Number(this.value);
    croppedImageData = "";
    cropStatus.textContent = "";
    drawCropPreview();
});

// Geser foto menggunakan mouse atau sentuhan
cropCanvas.addEventListener("pointerdown", function(event) {
    if (!cropSourceImage) return;

    isDragging = true;

    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    cropCanvas.setPointerCapture(event.pointerId);
});

cropCanvas.addEventListener("pointermove", function(event) {
    if (!isDragging) return;

    const rect = cropCanvas.getBoundingClientRect();

    const scaleX = cropCanvas.width / rect.width;
    const scaleY = cropCanvas.height / rect.height;

    cropOffsetX += (event.clientX - lastPointerX) * scaleX;
    cropOffsetY += (event.clientY - lastPointerY) * scaleY;

    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    croppedImageData = "";
    cropStatus.textContent = "";

    drawCropPreview();
});

function stopCropDragging() {
    isDragging = false;
}

cropCanvas.addEventListener("pointerup", stopCropDragging);
cropCanvas.addEventListener("pointercancel", stopCropDragging);

// Terapkan hasil crop
applyCrop.addEventListener("click", function() {
    if (!cropSourceImage) {
        alert("Pilih foto terlebih dahulu.");
        return;
    }

    try {
        croppedImageData = cropCanvas.toDataURL(
            "image/jpeg",
            0.82
        );

        cropStatus.textContent = "✓ Crop berhasil diterapkan!";
    } catch (error) {
        console.error("Gagal melakukan crop:", error);
        alert("Gagal memproses foto.");
    }
});


/* =========================
   PUBLISH POST
========================= */

postForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const file = postImage.files[0];
    const caption = postCaption.value.trim();

    if (!file) {
        alert("Silakan pilih foto terlebih dahulu.");
        return;
    }

    if (file.size > 3 * 1024 * 1024) {
        alert("Ukuran foto maksimal 3 MB.");
        return;
    }

    if (!croppedImageData) {
        alert("Silakan terapkan crop foto terlebih dahulu.");
        return;
    }

    if (!caption) {
        alert("Caption tidak boleh kosong.");
        return;
    }

    const newPost = {
        image: croppedImageData,
        caption: caption,
        visibility: postVisibility.value,
        date: new Date().toLocaleString("id-ID", {
            timeZone: "Asia/Makassar"
        })
    };

    posts.unshift(newPost);

    if (savePosts()) {
        postForm.reset();

        croppedImageData = "";
        cropSourceImage = null;
        cropEditor.hidden = true;
        cropStatus.textContent = "";

        displayOwnerPosts();

        alert("Postingan berhasil dipublikasikan!");
    } else {
        posts.shift();
    }
});

displayOwnerPosts();


// Tampilkan postingan ketika halaman dibuka
displayOwnerPosts();
