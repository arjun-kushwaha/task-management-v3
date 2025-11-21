import { useState, useEffect } from 'react';
import { mockApi } from '../services/mockApi';
import { clientService,employeeService, taskService,userService } from '../services/api';

const TaskAssignment = ({ onTaskCreated }) => {
  const [clients, setClients] = useState([]);
  const [employees, setEmployees] = useState([]);
  const loggedInUser = userService.get_logged_in_user();
  const [formData, setFormData] = useState({
    client_id: '',
    task_category: '',
    task_name: '',
    assigned_to: '',
    created_by: loggedInUser.id
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);
  
  // console.log('Logged in user:', userService.get_logged_in_user());
  // const loggedInUser = userService.get_logged_in_user();


  const loadData = async () => {
    const [clientsRes, employeesRes] = await Promise.all([
      clientService.getClients(),
      employeeService.getEmployees()
    ]);

    if (clientsRes.success) setClients(clientsRes.data);
    if (employeesRes.success) setEmployees(employeesRes.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const taskData = {
      ...formData,
      client_id: parseInt(formData.client_id),
      assigned_to: parseInt(formData.assigned_to)
    };

    
  console.log('Creating task with data:', taskData, 'by user:', loggedInUser.id);
    const response = await taskService.createTask(taskData);
    setMessage('Task assigned successfully!');
    // console.log('Task creation response:', response);
    if (response.success) {
      alert('Task assigned successfully!');
      setMessage('Task assigned successfully!');
      setFormData({
        client_id: '',
        task_category: '',
        task_name: '',
        assigned_to: '',
        created_by: loggedInUser.id
      });
      setTimeout(() => setMessage(''), 3000);
      onTaskCreated();
    } else {
      setMessage('Failed to create task');
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="task-assignment">
      <h2>Assign New Task</h2>
      <form onSubmit={handleSubmit} className="assignment-form">
        <div className="form-row">
          <div className="form-group">
            <label>Client *</label>
            <select
              name="client_id"
              value={formData.client_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Client</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name} ({client.code})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Task Category *</label>
            <input
              type="text"
              name="task_category"
              value={formData.task_category}
              onChange={handleChange}
              placeholder="e.g., Bank Statement, Return File, Audit"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Task Name *</label>
            <input
              type="text"
              name="task_name"
              value={formData.task_name}
              onChange={handleChange}
              placeholder="e.g., Bank A, GST Return"
              required
            />
          </div>

          <div className="form-group">
            <label>Assign To *</label>
            <select
              name="assigned_to"
              value={formData.assigned_to}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {message && (
          <div className={message.includes('success') ? 'success-message' : 'error-message'}>
            {message}
          </div>
        )}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Assigning...' : 'Assign Task'}
        </button>
      </form>
    </div>
  );
};

export default TaskAssignment;
