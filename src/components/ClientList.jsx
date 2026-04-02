import { Plus, Check, Edit2, X } from 'lucide-react';

export default function ClientList({
  clients,
  currentClientId,
  onSelectClient,
  onDeleteClient,
  onOpenAddClient,
  onOpenEditClient,
}) {
  return (
    <section className="section clients-section">
      <div className="section-header">
        <h2 className="section-title">Клиенты</h2>
        <button className="icon-btn" onClick={onOpenAddClient} title="Добавить клиента">
          <Plus size={16} />
        </button>
      </div>
      <div className="client-pills" id="clientPills">
        {clients.map((client) => {
          const isActive = client.id === currentClientId;
          return (
            <div
              key={client.id}
              className={`client-pill${isActive ? ' active' : ''}`}
              title="Клик подставит URL в форму"
              onClick={() => onSelectClient(client)}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {isActive && <Check size={14} style={{ marginRight: 6 }} />}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <span style={{ fontWeight: 700 }}>{client.name}</span>
                  <span
                    style={{
                      fontSize: 10,
                      opacity: 0.7,
                      marginTop: 2,
                      fontWeight: 400,
                      fontFamily: 'monospace',
                    }}
                  >
                    {client.baseUrl || 'нет URL'}
                  </span>
                </div>
              </div>
              <div className="item-actions" onClick={(e) => e.stopPropagation()}>
                <button
                  className="edit-btn"
                  title="Редактировать"
                  onClick={() => onOpenEditClient(client.id)}
                >
                  <Edit2 size={14} />
                </button>
                <button
                  className="delete-btn"
                  title="Удалить"
                  onClick={() => onDeleteClient(client)}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
