
/* =========================
   PUBLIC POSTS DISPLAY
========================= */

const publicPostsList =
    document.getElementById("publicPostsList");

function displayPublicPosts() {

    if (!publicPostsList) return;

    publicPostsList.innerHTML = "";

    let posts = [];

    try {
        const savedPosts = JSON.parse(
            localStorage.getItem("ambaPosts")
        );

        if (Array.isArray(savedPosts)) {
            posts = savedPosts;
        }
    } catch (error) {
        console.error("Gagal membaca postingan:", error);
    }

    // Hanya tampilkan postingan Public
    const publicPosts = posts.filter(post =>
        post &&
        post.visibility === "public" &&
        typeof post.image === "string" &&
        typeof post.caption === "string"
    );

    if (publicPosts.length === 0) {
        publicPostsList.innerHTML = `
            <div class="public-empty">
                <p>Belum ada postingan publik.</p>
                <span>Postingan yang kamu publikasikan akan muncul di sini.</span>
            </div>
        `;
        return;
    }

    publicPosts.forEach(post => {

        const postCard = document.createElement("article");
        postCard.className = "public-post";

        const image = document.createElement("img");
        image.src = post.image;
        image.alt = "Foto postingan";
        image.loading = "lazy";

        const caption = document.createElement("p");
        caption.className = "public-post-caption";
        caption.textContent = post.caption;

        const date = document.createElement("small");
        date.className = "public-post-date";
        date.textContent = post.date
    ? String(post.date).split(",")[0]
    : "";

        const author = document.createElement("strong");
        author.className = "public-post-author";
        author.textContent = "ridho_anaheim";

        const postHeader = document.createElement("div");
        postHeader.className = "public-post-header";
        postHeader.appendChild(author);
        postHeader.appendChild(date);

        postCard.appendChild(postHeader);
        postCard.appendChild(image);
        postCard.appendChild(caption);

        publicPostsList.appendChild(postCard);
    });
}

// Tampilkan postingan
displayPublicPosts();
