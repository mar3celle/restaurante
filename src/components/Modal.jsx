<Modal onClose={() => setModalAberto(false)}>
  <h2>Cardápio</h2>

  {/* 🔹 ABAS */}
  <div style={{ marginBottom: 10 }}>
    <button onClick={() => setCategoriaAtiva("entrada")}>
      🍟 Entradas
    </button>

    <button onClick={() => setCategoriaAtiva("prato")}>
      🍔 Pratos
    </button>

    <button onClick={() => setCategoriaAtiva("bebida")}>
      🥤 Bebidas
    </button>

    <button onClick={() => setCategoriaAtiva("sobremesa")}>
      🍰 Sobremesas
    </button>
  </div>

  {/* 🔹 ITENS FILTRADOS */}
  {itensFiltrados.map(item => (
    <button
      key={item.id}
      onClick={() => adicionarPedido(item)}
      style={{
        display: "block",
        marginBottom: 5,
        width: "100%"
      }}
    >
      {item.nome} - €{item.preco}
    </button>
  ))}
</Modal>