function Modal({ children, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {children}
        <button 
          className="btn btn-dark" 
          onClick={onClose}
          style={{ 
            width: "100%", 
            marginTop: "16px",
            padding: "12px"
          }}
        >
          ✖️ Fechar
        </button>
      </div>
    </div>
  )
}

export default Modal
