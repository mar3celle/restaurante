function MesaCard({ mesa, onSelecionar }) {
  return (
    <button
      onClick={() => onSelecionar(mesa.id)}
      style={styles.mesaCard}
    >
      <h2>Mesa {mesa.id}</h2>
      <p>{mesa.pedidos.length} itens</p>
    </button>
  )
}

const styles = {
  mesaCard: {
    background: "white",
    padding: 20,
    borderRadius: 10,
    width: 150,
    cursor: "pointer",
    boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
  }
}

export default MesaCard
