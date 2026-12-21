// One database per local profile. A profile name is not authentication.
class LocalJournalStore {
  constructor(owner = "guest") {
    this.owner = owner;
  }
  async open() {
    this.db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("Still:still:" + this.owner, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("pages");
        request.result.createObjectStore("media");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    this.db.onversionchange = () => this.db.close();
    this.db.onabort = () =>
      alert("本次修改未保存。请检查设备剩余空间和浏览器存储权限。");
    return this.db;
  }
  write() {
    return this.db.transaction("pages", "readwrite");
  }
  record(book) {
    return {
      ...book,
      schemaVersion: 1,
      ownerId: this.owner,
      updatedAt: Date.now(),
    };
  }
  saveBook(id, book) {
    const tx = this.write();
    tx.objectStore("pages").put(this.record(book), id);
    return tx;
  }
  saveLibrary(books) {
    this.write().objectStore("pages").put(books, "@library");
  }
  async getBook(id, urls) {
    const book = await this.read("pages", id);
    await this.hydrate(book, urls);
    return book;
  }
  read(store, id) {
    return new Promise((resolve, reject) => {
      const req = this.db.transaction(store).objectStore(store).get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  // Resolve only the covers or the opened book, never the entire media store.
  async hydrate(data, urls) {
    const ids = new Set();
    function collect(value) {
      if (
        typeof value === "string" &&
        /^media-[a-f0-9]{64}$/.test(value) &&
        !urls[value]
      )
        ids.add(value);
      else if (value && typeof value === "object")
        Object.values(value).forEach(collect);
    }
    collect(data);
    await Promise.all(
      [...ids].map(async (id) => {
        const blob = await this.read("media", id);
        if (!blob) throw Error("Missing journal image");
        urls[id] ??= URL.createObjectURL(blob);
      }),
    );
  }
  async addCanvas(canvas, quality, urls) {
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!blob) throw Error("Photo conversion failed");
    const hash = await crypto.subtle.digest(
      "SHA-256",
      await blob.arrayBuffer(),
    );
    const id =
      "media-" +
      Array.from(new Uint8Array(hash), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("");
    if (!urls[id]) {
      await new Promise((resolve, reject) => {
        const tx = this.db.transaction("media", "readwrite");
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        tx.objectStore("media").put(blob, id);
      });
      urls[id] = URL.createObjectURL(blob);
    }
    return id;
  }
}
const journalStore = new LocalJournalStore();
function storageFailure(error) {
  console.error(error);
  alert("手帐数据读取失败，请检查浏览器存储权限，刷新后重试。");
}
