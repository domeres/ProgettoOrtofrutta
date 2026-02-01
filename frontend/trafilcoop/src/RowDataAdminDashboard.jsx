import "./RowDataAdminDashboard.css";

const RowDataAdminDashboard = ({ account, onDelete }) => {
    const currentRole = account.role || "Basic"; // fallback
  
    const roleClass =
      currentRole === "Admin"
        ? "role-admin"
        : currentRole === "Operator"
        ? "role-operator"
        : "role-basic";
  
    return (
      <tr className="admin-row">
        <td>{account.name}</td>
  
        <td className="email-cell">{account.email}</td>
  
      <td>
        <span className={`role-pill ${roleClass}`}>
          {currentRole.toLowerCase()}
        </span>
      </td>
  
        <td className="text-end">
          <button
            type="button"
            className="btn btn-sm delete-btn"
            onClick={onDelete}
          >
            <i className="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    );
  };


export default RowDataAdminDashboard;
