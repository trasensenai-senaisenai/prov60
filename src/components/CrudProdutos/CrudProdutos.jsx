
import { useEffect, useState } from "react";
import "./CrudProdutos.css";

const API = "http://localhost:4000/api/produtos";
const API_CATEGORIAS = "http://localhost:4000/api/categorias";
const API_MARCAS = "http://localhost:4000/api/marcas";

export default function CrudProdutos() {
  const [lista, setLista] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [form, setForm] = useState({
    id: null,
    nome: "",
    descricao: "",
    categoria_id: "",
    marca_id: "",
    preco: "",
    estoque: "",
  });

  const emEdicao = form.id !== null;

  useEffect(() => {
    carregarProdutos();
    carregarCategorias();
    carregarMarcas();
  }, []);

  async function carregarProdutos() {
    const res = await fetch(API);
    const dados = await res.json();
    setLista(dados || []);
  }
  async function carregarCategorias() {
    const res = await fetch(API_CATEGORIAS);
    setCategorias(await res.json());
  }
  async function carregarMarcas() {
    const res = await fetch(API_MARCAS);
    setMarcas(await res.json());
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function limparForm() {
    setForm({
      id: null,
      nome: "",
      descricao: "",
      categoria_id: "",
      marca_id: "",
      preco: "",
      estoque: "",
    });
  }

  async function criarProduto() {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const novo = await res.json();
    if (!novo || !novo.id) {
      await carregarProdutos();
    } else {
      setLista((antiga) => [novo, ...antiga]);
    }
    limparForm();
  }

  async function atualizarProduto() {
    const res = await fetch(`${API}/${form.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const atualizado = await res.json();
    if (!atualizado || !atualizado.id) {
      await carregarProdutos();
    } else {
      setLista((itens) =>
        itens.map((p) => (p.id === atualizado.id ? atualizado : p))
      );
    }
    limparForm();
  }

  async function removerProduto(id) {
    const confirmar = window.confirm("Tem certeza que deseja remover este produto?");
    if (!confirmar) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    setLista((itens) => itens.filter((p) => p.id !== id));
  }

  function iniciarEdicao(produto) {
    setForm(produto);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!form.nome.trim()) {
      alert("Nome é obrigatório.");
      return;
    }
    if (emEdicao) atualizarProduto();
    else criarProduto();
  }

  return (
    <div className="card crud">
      <h2 className="crud__title">Gestão de Produtos</h2>
      <p className="crud__subtitle">CRUD simples de Produtos consumindo API.</p>

      <form onSubmit={onSubmit} className="crud__form">
        <div className="form-row">
          <div className="form-field">
            <label className="label">Nome </label>
            <input
              className="input"
              type="text"
              name="nome"
              value={form.nome}
              onChange={handleChange}
              placeholder="Ex.: Notebook Dell"
            />
          </div>
          <div className="form-field">
            <label className="label">Descrição</label>
            <textarea
              className="input"
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              placeholder="Detalhes do produto"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="label">Categoria</label>
            <select
              className="input"
              name="categoria_id"
              value={form.categoria_id}
              onChange={handleChange}
            >
              <option value="">Selecione...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="label">Marca</label>
            <select
              className="input"
              name="marca_id"
              value={form.marca_id}
              onChange={handleChange}
            >
              <option value="">Selecione...</option>
              {marcas.map((m) => (
                <option key={m.id} value={m.id}>{m.nome}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="label">Preço</label>
            <input
              className="input"
              type="number"
              name="preco"
              value={form.preco}
              onChange={handleChange}
              placeholder="0.00"
            />
          </div>
          <div className="form-field">
            <label className="label">Estoque</label>
            <input
              className="input"
              type="number"
              name="estoque"
              value={form.estoque}
              onChange={handleChange}
              placeholder="0"
            />
          </div>
        </div>

        <div className="actions">
          <button type="submit" className="btn btn-primary">
            {emEdicao ? "Atualizar" : "Adicionar"}
          </button>
          <button type="button" onClick={limparForm} className="btn btn-ghost">
            Limpar
          </button>
        </div>
      </form>

      <table className="table">
        <thead>
          <tr>
            <th className="th">Nome</th>
            <th className="th">Descrição</th>
            <th className="th">Categoria</th>
            <th className="th">Marca</th>
            <th className="th">Preço</th>
            <th className="th">Estoque</th>
            <th className="th">Ações</th>
          </tr>
        </thead>
        <tbody>
          {lista.length === 0 ? (
            <tr>
              <td className="td" colSpan={7}>— Nenhum produto cadastrado —</td>
            </tr>
          ) : (
            lista.map((p) => (
              <tr key={p.id}>
                <td className="td">{p.nome}</td>
                <td className="td">{p.descricao}</td>
                <td className="td">{categorias.find((c) => c.id === p.categoria_id)?.nome || "—"}</td>
                <td className="td">{marcas.find((m) => m.id === p.marca_id)?.nome || "—"}</td>
                <td className="td">R$ {p.preco}</td>
                <td className="td">{p.estoque}</td>
                <td className="td">
                  <div className="row-actions">
                    <button className="btn btn-small" onClick={() => iniciarEdicao(p)}>Editar</button>
                    <button className="btn btn-small" onClick={() => removerProduto(p.id)}>Remover</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
