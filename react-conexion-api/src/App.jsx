import React, { useEffect, useState } from "react";

const API = "https://jsonplaceholder.typicode.com/posts";

export default function App() {
  // --- états principaux
  const [posts, setPosts] = useState([]);          // liste des posts chargés
  const [loading, setLoading] = useState(false);   // indicateur chargement global
  const [error, setError] = useState(null);        // message d'erreur éventuel

  // --- état du formulaire (contrôlé)
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [userId, setUserId] = useState("");

  // --- édition : si non null => mode "update"
  const [selectedPost, setSelectedPost] = useState(null);

  // ----------------------------
  // READ : charger les posts au montage
  // ----------------------------
  useEffect(() => {
    const controller = new AbortController(); // pour pouvoir annuler la requête si needed
    const signal = controller.signal;

    async function loadPosts() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(API, { signal });
        if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`);
        const data = await res.json();
        // on limite pour l'exemple (les 10 premiers)
        setPosts(data.slice(0, 10));
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPosts();
    return () => controller.abort(); // cleanup si le composant se démonte
  }, []);

  // ----------------------------
  // CREATE : appel POST
  // ----------------------------
  async function handleCreate(e) {
    e.preventDefault();
    const payload = {
      title: title.trim(),
      body: body.trim(),
      userId: userId ? Number(userId) : 1,
    };
    if (!payload.title || !payload.body) {
      alert("Titre et contenu requis.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Échec création (${res.status})`);
      const newPost = await res.json();
      // ajout au début de la liste (UI immédiate)
      setPosts(prev => [newPost, ...prev]);
      // reset formulaire
      setTitle("");
      setBody("");
      setUserId("");
      alert("Post créé (API simulée).");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ----------------------------
  // UPDATE : appel PUT
  // ----------------------------
  async function handleUpdate(e) {
    e.preventDefault();
    if (!selectedPost) return;
    const payload = {
      title: title.trim(),
      body: body.trim(),
      userId: Number(userId) || 1,
    };
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/${selectedPost.id}`, {
        method: "PUT", // ou PATCH selon l'intention
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Échec mise à jour (${res.status})`);
      const updated = await res.json();
      // remplacer l'élément dans la liste (immutability)
      setPosts(prev => prev.map(p => (p.id === selectedPost.id ? updated : p)));
      // vider le mode édition
      setSelectedPost(null);
      setTitle("");
      setBody("");
      setUserId("");
      alert("Post mis à jour (API simulée).");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // débuter l'édition : remplir le formulaire avec le post existant
  function startEdit(post) {
    setSelectedPost(post);
    setTitle(post.title);
    setBody(post.body);
    setUserId(String(post.userId ?? ""));
  }

  function cancelEdit() {
    setSelectedPost(null);
    setTitle("");
    setBody("");
    setUserId("");
  }

  // ----------------------------
  // DELETE : appel DELETE (avec confirm)
  // ----------------------------
  async function handleDelete(id) {
    const ok = window.confirm("Voulez-vous vraiment supprimer ce post ?");
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Échec suppression (${res.status})`);
      // enlever du state
      setPosts(prev => prev.filter(p => p.id !== id));
      alert("Post supprimé (API simulée).");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ----------------------------
  // rendu JSX
  // ----------------------------
  return (
    <div className="app">
      <h1>CRUD Posts — jsonplaceholder</h1>

      <form onSubmit={selectedPost ? handleUpdate : handleCreate} className="form">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Titre"
        />
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Contenu"
        />
        <input
          value={userId}
          onChange={e => setUserId(e.target.value)}
          placeholder="userId (optionnel)"
        />
        {selectedPost ? (
          <>
            <button type="submit" disabled={loading}>Mettre à jour</button>
            <button type="button" onClick={cancelEdit} disabled={loading}>Annuler</button>
          </>
        ) : (
          <button type="submit" disabled={loading}>Créer</button>
        )}
      </form>

      {loading && <p>Chargement...</p>}
      {error && <p className="error">Erreur : {error}</p>}

      <ul className="list">
        {posts.map(p => (
          <li key={p.id} className="item">
            <h3>{p.title} <small>#{p.id}</small></h3>
            <p>{p.body}</p>
            <div className="actions">
              <button onClick={() => startEdit(p)} disabled={loading}>Modifier</button>
              <button onClick={() => handleDelete(p.id)} disabled={loading}>Supprimer</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
