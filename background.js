/* =========================
   RF OFFICIAL BACKGROUND SYSTEM
   Penyimpanan lokal: IndexedDB
========================= */

(() => {
    "use strict";

    const DB_NAME = "AmbaBoardLocal";
    const STORE_NAME = "backgrounds";
    const RECORD_KEY = "dashboardBackground";

    const $ = id => document.getElementById(id);
    const ownerMode = Boolean($("saveDashboardBg"));
    const welcome = document.querySelector(".Welcome");
    const preview = $("bgEditorPreview");

    let db = null;
    let currentRecord = null;
    let selectedBlob = null;
    let previewType = null;
    let previewSource = null;
    let previewFrame = null;

    function setStatus(message) {
        const status = $("bgStatus");
        if (status) status.textContent = message;
    }

    function openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, 1);

            request.onupgradeneeded = event => {
                const database = event.target.result;
                if (!database.objectStoreNames.contains(STORE_NAME)) {
                    database.createObjectStore(STORE_NAME, { keyPath: "key" });
                }
            };

            request.onsuccess = () => {
                const database = request.result;
                database.onversionchange = () => database.close();
                resolve(database);
            };
            request.onerror = () => reject(request.error);
        });
    }

    function databaseAction(mode, action) {
        return new Promise((resolve, reject) => {
            if (!db) {
                reject(new Error("Database belum siap."));
                return;
            }

            let result;
            let request;
            let settled = false;
            const transaction = db.transaction(STORE_NAME, mode);
            const store = transaction.objectStore(STORE_NAME);

            try {
                request = action(store);
            } catch (error) {
                reject(error);
                return;
            }

            if (request) {
                request.onsuccess = () => { result = request.result; };
                request.onerror = () => {
                    if (!settled) {
                        settled = true;
                        reject(request.error || new Error("Permintaan database gagal."));
                    }
                };
            }

            transaction.oncomplete = () => {
                if (!settled) {
                    settled = true;
                    resolve(result);
                }
            };
            transaction.onerror = () => {
                if (!settled) {
                    settled = true;
                    reject(transaction.error || new Error("Transaksi database gagal."));
                }
            };
            transaction.onabort = () => {
                if (!settled) {
                    settled = true;
                    reject(transaction.error || new Error("Transaksi database dibatalkan."));
                }
            };
        });
    }

    function getSettings() {
        return {
            x: Number($("bgPositionX")?.value ?? 50),
            y: Number($("bgPositionY")?.value ?? 50),
            zoom: Number($("bgZoom")?.value ?? 1),
            blur: Number($("bgBlur")?.value ?? 0),
            overlay: Number($("bgOverlay")?.value ?? 0.35)
        };
    }

    function getDraft() {
        const type = $("bgType").value;
        return {
            key: RECORD_KEY,
            type,
            blob: selectedBlob || currentRecord?.blob || null,
            gradient: $("bgGradient").value,
            settings: getSettings()
        };
    }

    function getGradient(name) {
        const gradients = {
            crimson: "linear-gradient(135deg, #101014, #7d182b, #e63950)",
            midnight: "linear-gradient(135deg, #080d1b, #142b52, #3869a8)",
            purple: "linear-gradient(135deg, #170c27, #54247c, #a34da8)",
            sunset: "linear-gradient(135deg, #30132d, #a33d4f, #ed9253)"
        };
        return gradients[name] || gradients.crimson;
    }

    function applyBackgroundSettings(target, settings = {}) {
        if (!target) return;

        const media = target.querySelector(".dashboard-bg-media");
        const overlay = target.querySelector(".dashboard-bg-overlay");

        const x = Math.min(100, Math.max(0, Number(settings.x ?? 50)));
        const y = Math.min(100, Math.max(0, Number(settings.y ?? 50)));
        const zoom = Math.min(2, Math.max(1, Number(settings.zoom ?? 1)));
        const blur = Math.min(12, Math.max(0, Number(settings.blur ?? 0)));
        const opacity = Math.min(0.9, Math.max(0, Number(settings.overlay ?? 0.35)));

        if (media) {
            // CSS variables plus !important rules keep these controls authoritative.
            media.style.setProperty("--bg-x", `${x}%`);
            media.style.setProperty("--bg-y", `${y}%`);
            media.style.setProperty("--bg-zoom", String(zoom));
            media.style.setProperty("--bg-blur", `${blur}px`);
        }

        if (overlay) {
            overlay.style.background = `linear-gradient(110deg,
                rgba(16,16,20,${opacity}),
                rgba(16,16,20,${Math.min(opacity + 0.2, 0.95)}))`;
        }
    }

    function removeBackgroundLayer(target) {
        const oldLayer = target?.querySelector(":scope > .dashboard-bg-layer");
        if (!oldLayer) return;

        const objectUrl = oldLayer.dataset.objectUrl;
        oldLayer.remove();
        if (objectUrl) URL.revokeObjectURL(objectUrl);
    }

    function renderBackground(target, record) {
        if (!target) return;

        removeBackgroundLayer(target);

        if (!record) {
            target.classList.remove("has-custom-background");
            return;
        }

        const layer = document.createElement("div");
        layer.className = "dashboard-bg-layer";

        const visual = document.createElement("div");
        visual.className = "dashboard-bg-visual";

        if (record.type === "gradient") {
            visual.style.background = getGradient(record.gradient);
        } else if (record.blob) {
            const url = URL.createObjectURL(record.blob);
            layer.dataset.objectUrl = url;

            if (record.type === "video") {
                const video = document.createElement("video");
                video.src = url;
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                video.preload = "metadata";
                video.className = "dashboard-bg-media";

                if (target !== preview) {
                    video.autoplay = true;
                    video.play().catch(() => {});
                }
                visual.appendChild(video);
            } else if (record.type === "image") {
                const image = document.createElement("img");
                image.src = url;
                image.alt = "";
                image.decoding = "async";
                image.className = "dashboard-bg-media";
                visual.appendChild(image);
            } else {
                URL.revokeObjectURL(url);
                delete layer.dataset.objectUrl;
                return;
            }
        } else {
            return;
        }

        const overlay = document.createElement("div");
        overlay.className = "dashboard-bg-overlay";
        layer.append(visual, overlay);
        target.prepend(layer);
        target.classList.add("has-custom-background");
        applyBackgroundSettings(target, record.settings || {});
    }

    function syncTypeVisibility() {
        if (!$("bgType")) return;
        const type = $("bgType").value;
        const fileGroup = $("bgFileGroup");
        const gradientGroup = $("bgGradientGroup");

        if (fileGroup) fileGroup.style.display = type === "gradient" ? "none" : "block";
        if (gradientGroup) gradientGroup.style.display = type === "gradient" ? "block" : "none";
    }

    function updatePreview() {
        if (!preview) return;
        if (previewFrame) cancelAnimationFrame(previewFrame);

        previewFrame = requestAnimationFrame(() => {
            const record = getDraft();
            if ((record.type === "image" || record.type === "video") && !record.blob) {
                setStatus("Silakan pilih file terlebih dahulu.");
                previewFrame = null;
                return;
            }

            const source = record.type === "gradient" ? record.gradient : record.blob;
            if (previewType !== record.type || previewSource !== source) {
                renderBackground(preview, record);
                previewType = record.type;
                previewSource = source;
            } else {
                applyBackgroundSettings(preview, record.settings);
            }
            previewFrame = null;
        });
    }

    async function loadBackground() {
        currentRecord = await databaseAction(
            "readonly",
            store => store.get(RECORD_KEY)
        );

        if (currentRecord && ownerMode) {
            $("bgType").value = currentRecord.type || "gradient";
            $("bgGradient").value = currentRecord.gradient || "crimson";

            const settings = currentRecord.settings || {};
            $("bgPositionX").value = settings.x ?? 50;
            $("bgPositionY").value = settings.y ?? 50;
            $("bgZoom").value = settings.zoom ?? 1;
            $("bgBlur").value = settings.blur ?? 0;
            $("bgOverlay").value = settings.overlay ?? 0.35;
        }

        if (currentRecord) renderBackground(welcome, currentRecord);
        if (ownerMode) {
            syncTypeVisibility();
            updatePreview();
            setStatus(currentRecord ? "Background berhasil dimuat." : "Pilih background untuk mulai mengatur.");
        }
    }

    async function saveBackground() {
        const record = getDraft();

        if ((record.type === "image" || record.type === "video") && !record.blob) {
            setStatus("Pilih foto atau video terlebih dahulu.");
            return;
        }
        if (record.type === "image" && !record.blob.type.startsWith("image/")) {
            setStatus("File yang dipilih bukan gambar.");
            return;
        }
        if (record.type === "video" && !record.blob.type.startsWith("video/")) {
            setStatus("File yang dipilih bukan video.");
            return;
        }

        try {
            await databaseAction("readwrite", store => store.put(record));
            currentRecord = record;
            selectedBlob = null;
            renderBackground(welcome, record);
            previewType = null;
            previewSource = null;
            updatePreview();
            $("bgFile").value = "";
            setStatus("Background berhasil disimpan secara lokal!");
        } catch (error) {
            console.error("Gagal menyimpan background:", error);
            setStatus("Gagal menyimpan. Periksa kapasitas penyimpanan browser.");
        }
    }

    async function resetBackground() {
        try {
            await databaseAction("readwrite", store => store.delete(RECORD_KEY));
            currentRecord = null;
            selectedBlob = null;
            previewType = null;
            previewSource = null;
            renderBackground(welcome, null);
            renderBackground(preview, null);
            $("bgFile").value = "";
            setStatus("Background berhasil direset.");
        } catch (error) {
            console.error("Gagal mereset background:", error);
            setStatus("Gagal mereset background.");
        }
    }

    function setupOwnerControls() {
        if (!ownerMode) return;

        syncTypeVisibility();
        updatePreview();

        $("bgFile").addEventListener("change", event => {
            selectedBlob = event.target.files?.[0] || null;
            updatePreview();
        });

        ["bgPositionX", "bgPositionY", "bgZoom", "bgBlur", "bgOverlay"].forEach(id => {
            const slider = $(id);
            if (slider) slider.addEventListener("input", updatePreview);
        });

        $("bgType").addEventListener("change", () => {
            syncTypeVisibility();
            updatePreview();
        });
        $("bgGradient").addEventListener("change", updatePreview);
        $("saveDashboardBg").addEventListener("click", saveBackground);
        $("resetDashboardBg").addEventListener("click", resetBackground);
    }

    async function initialize() {
        // Pasang event lebih dulu agar kontrol tidak mati jika IndexedDB gagal dibuka.
        setupOwnerControls();

        try {
            db = await openDatabase();
            await loadBackground();
        } catch (error) {
            console.error("Background system error:", error);
            if (ownerMode) setStatus("Penyimpanan lokal gagal dibuka. Jalankan halaman melalui Live Server atau localhost.");
        }
    }

    initialize();
})();
