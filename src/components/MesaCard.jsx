function MesaCard({ mesa, onSelect }) {
  const ocupada = mesa.pedidos.length > 0

  return (
    <div
      className={`card card--${ocupada ? "ocupada" : "livre"}`}
      onClick={() => onSelect(mesa.id)}
    >
      <span className={`badge ${ocupada ? "badge--ocupada" : "badge--livre"}`}>
        {ocupada ? "Ocupada" : "Livre"}
      </span>

      <h2 className="mesa-title">Mesa {mesa.id}</h2>
      <p>{ocupada ? `${mesa.pedidos.length} ite${mesa.pedidos.length === 1 ? "m" : "ns"}` : "—"}</p>
    </div>
  )
}

export default MesaCard
