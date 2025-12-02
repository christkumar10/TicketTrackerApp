
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  const [tickets, setTickets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    desc: '',
    priority: 'medium',
    status: 'open'
  });

  const fetchTickets = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const res = await axios.get('http://localhost:5000/tickets', { params });
      setTickets(res.data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter, priorityFilter]);

  const createTicket = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/tickets', newTicket);
      setNewTicket({ title: '', desc: '', priority: 'medium', status: 'open' });
      setShowForm(false);
      fetchTickets();
      alert('✅ Ticket created successfully!');
    } catch (error) {
      console.error('Error creating ticket:', error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;
      alert(`❌ Failed to create ticket: ${errorMsg}\n\nPlease ensure MongoDB is running.`);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/tickets/${id}`, { status: newStatus });
      fetchTickets();
    } catch (error) {
      console.error('Error updating ticket:', error);
    }
  };

  const deleteTicket = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await axios.delete(`http://localhost:5000/tickets/${id}`);
        fetchTickets();
      } catch (error) {
        console.error('Error deleting ticket:', error);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTicket(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">Ticket Dashboard</h1>
      
      <div className="text-center mb-4">
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Create New Ticket'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title">Create New Ticket</h5>
            <form onSubmit={createTicket}>
              <div className="mb-3">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  className="form-control"
                  name="title"
                  value={newTicket.title}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter ticket title"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-control"
                  name="desc"
                  value={newTicket.desc}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter ticket description"
                  rows="4"
                />
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Priority *</label>
                  <select
                    className="form-select"
                    name="priority"
                    value={newTicket.priority}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    name="status"
                    value={newTicket.status}
                    onChange={handleInputChange}
                  >
                    <option value="open">Open</option>
                    <option value="in">In Progress</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-success me-2">Create Ticket</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="row mb-3">
        <div className="col-md-6">
          <select className="form-select" onChange={(e) => setStatusFilter(e.target.value)} value={statusFilter}>
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in">In Progress</option>
          </select>
        </div>
        <div className="col-md-6">
          <select className="form-select" onChange={(e) => setPriorityFilter(e.target.value)} value={priorityFilter}>
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div className="alert alert-info">
        Total Tickets: <strong>{tickets.length}</strong>
      </div>

      <table className="table table-striped table-bordered">
        <thead className="table-dark">
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center text-muted">No tickets found. Create your first ticket!</td>
            </tr>
          ) : (
            tickets.map(ticket => (
              <tr key={ticket._id}>
                <td><strong>{ticket.title}</strong></td>
                <td>{ticket.desc}</td>
                <td>
                  <span className={`badge bg-${ticket.priority === 'high' ? 'danger' : ticket.priority === 'medium' ? 'warning' : 'success'}`}>
                    {ticket.priority.toUpperCase()}
                  </span>
                </td>
                <td>
                  <select 
                    className="form-select form-select-sm"
                    value={ticket.status} 
                    onChange={(e) => updateStatus(ticket._id, e.target.value)}
                  >
                    <option value="open">Open</option>
                    <option value="in">In Progress</option>
                  </select>
                </td>
                <td>
                  <button 
                    className="btn btn-danger btn-sm" 
                    onClick={() => deleteTicket(ticket._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
