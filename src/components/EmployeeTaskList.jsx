import { useState } from 'react';
import { mockApi } from '../services/mockApi';
import { employeeService, taskService } from '../services/api';

const EmployeeTaskList = ({ tasks, onRefresh, activeTab }) => {
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    status: '',
    updatedTill: ''
  });
  const canUpdateTask = (task) => {
    return task.approvalStatus !== 'approved';
  };

  const handleEdit = (task) => {
    if (!canUpdateTask(task)) return;

    setEditingTask(task.id);
    setFormData({
      status: task.status,
      updatedTill: task.updatedTill || ''
    });
  };

  const handleCancel = () => {
    setEditingTask(null);
    setFormData({ status: '', updatedTill: '' });
  };

  const handleSave = async (taskId) => {
    const response = await taskService.updateTaskStatus(
      taskId,
      formData.status,
      formData.updatedTill
    );

    if (response.success) {
      setEditingTask(null);
      onRefresh();
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      pending: 'badge-pending',
      in_progress: 'badge-progress',
      completed: 'badge-completed'
    };
    return statusColors[status] || 'badge-pending';
  };

  const getApprovalBadge = (status) => {
    const approvalColors = {
      pending: 'badge-approval-pending',
      approved: 'badge-approval-approved',
      rejected: 'badge-approval-rejected'
    };
    return approvalColors[status] || 'badge-approval-pending';
  };

  const getTabTitle = () => {
    if (activeTab === 'assigned') return 'Assigned Tasks';
    if (activeTab === 'completed') return 'Completed Tasks';
    if (activeTab === 'pending') return 'Pending Tasks';
    return 'My Tasks';
  };

  return (
    <div className="employee-task-list">
      <div className="task-list-header">
        <h2>{getTabTitle()}</h2>
        <button onClick={onRefresh} className="refresh-btn">Refresh</button>
      </div>

      {tasks.length === 0 ? (
        <p className="no-tasks">No tasks found</p>
      ) : (
        <div className="tasks-grid">
          {tasks.map(task => (
            <div key={task.id} className="task-card">
              <div className="task-card-header">
                <h3>{task.clientName}</h3>
                <div className="task-badges">
                  <span className={`badge ${getStatusBadge(task.status)}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                  <span className={`badge ${getApprovalBadge(task.approvalStatus)}`}>
                    {task.approvalStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="task-card-body">
                <div className="task-detail">
                  <strong>Category:</strong> {task.taskCategory}
                </div>
                <div className="task-detail">
                  <strong>Task:</strong> {task.taskName}
                </div>

                {editingTask === task.id ? (
                  <div className="edit-form">
                    <div className="form-group">
                      <label>Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Updated Till</label>
                      <input
                        type="date"
                        value={formData.updatedTill}
                        onChange={(e) => setFormData({ ...formData, updatedTill: e.target.value })}
                      />
                    </div>

                    <div className="edit-actions">
                      <button onClick={() => handleSave(task.id)} className="save-btn">
                        Save
                      </button>
                      <button onClick={handleCancel} className="cancel-btn">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="task-detail">
                      <strong>Updated Till:</strong> {task.updatedTill || 'Not updated'}
                    </div>
                    <div className="task-detail">
                      <strong>Last Updated:</strong> {task.updatedAt}
                    </div>

                    {task.approvalStatus === 'rejected' && (
                      <div className="rejection-notice">
                        Status update was rejected. Please update again.
                      </div>
                    )}

                    {task.approvalStatus === 'approved' && (
                      <div className="approval-notice">
                        This task has been approved. No further updates allowed.
                      </div>
                    )}

                    {canUpdateTask(task) ? (
                      <button onClick={() => handleEdit(task)} className="update-btn">
                        Update Status
                      </button>
                    ) : (
                      <button className="update-btn disabled" disabled>
                        Update Locked
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployeeTaskList;
