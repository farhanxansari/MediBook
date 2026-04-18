import { useState, useEffect } from 'react';
import { db } from './firebase'; 
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [activeTab, setActiveTab] = useState('upcoming');
  
  // --- FIREBASE STATE ---
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // --- CRUD: READ (Fetch Data from Firebase) ---
  const fetchData = async () => {
    try {
      // 1. Fetch Doctors
      const docsSnapshot = await getDocs(collection(db, "doctors"));
      const docsData = docsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDoctors(docsData);

      // 2. Fetch Appointments
      const apptsSnapshot = await getDocs(collection(db, "appointments"));
      const apptsData = apptsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAppointments(apptsData);
    } catch (error) {
      console.error("Error fetching data: ", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- CRUD: CREATE (Book an Appointment) ---
  const handleBookAppointment = async (doctor) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const formattedDate = tomorrow.toLocaleDateString('en-US', { 
      month: 'short', day: 'numeric', year: 'numeric' 
    });

    try {
      const newAppointment = {
        doctorName: doctor.name,
        specialty: doctor.spec,
        date: formattedDate, 
        time: "10:00 AM",
        status: "upcoming"
      };
      
      await addDoc(collection(db, "appointments"), newAppointment);
      alert(`✅ Success! Your appointment with ${doctor.name} is confirmed for ${formattedDate}.`);
      
      fetchData(); 
      setCurrentPage('dashboard'); 
    } catch (error) {
      console.error("Error booking: ", error);
      alert("❌ Failed to book appointment. Please try again.");
    }
  };

  // --- CRUD: DELETE (Cancel Appointment) ---
  const handleCancelAppointment = async (id) => {
    if(window.confirm("Are you sure you want to cancel this appointment?")) {
      try {
        await deleteDoc(doc(db, "appointments", id));
        alert("Appointment Cancelled.");
        fetchData(); 
      } catch (error) {
        console.error("Error cancelling: ", error);
      }
    }
  };

  const upcomingAppointments = appointments.filter(app => app.status === 'upcoming');
  const pastAppointments = appointments.filter(app => app.status === 'past');

  // --- UI RENDERING FUNCTIONS ---

  const renderNavbar = () => (
    <nav className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <h1 className="text-2xl font-extrabold text-blue-600 cursor-pointer tracking-tight" onClick={() => setCurrentPage('dashboard')}>
        MediBook<span className="text-blue-400">.</span>
      </h1>
      <div className="space-x-4">
        {currentPage !== 'login' && currentPage !== 'signup' && (
          <button onClick={() => setCurrentPage('login')} className="text-gray-600 hover:text-blue-600 font-medium transition">Login</button>
        )}
        <button onClick={() => setCurrentPage('book')} className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition shadow-md font-medium">
          Book Appointment
        </button>
      </div>
    </nav>
  );

  const renderDashboard = () => (
    <main className="max-w-6xl mx-auto p-6 mt-6 animate-fade-in">
      <header className="mb-10">
        <h2 className="text-3xl font-extrabold text-gray-800">Welcome back, Farhan 👋</h2>
        <p className="text-gray-500 mt-2 text-lg">Manage your telehealth appointments and medical records here.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div onClick={() => setCurrentPage('book')} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
          <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 text-3xl group-hover:bg-blue-600 group-hover:text-white transition-colors">📅</div>
          <h3 className="text-xl font-bold text-gray-800">Book New</h3>
          <p className="text-sm text-gray-500 mt-2">Find a doctor and schedule a new visit instantly.</p>
        </div>
        <div onClick={() => setCurrentPage('doctors')} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
          <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 text-3xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">👨‍⚕️</div>
          <h3 className="text-xl font-bold text-gray-800">My Doctors</h3>
          <p className="text-sm text-gray-500 mt-2">View your saved medical professionals and history.</p>
        </div>
        <div onClick={() => setCurrentPage('settings')} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
          <div className="h-16 w-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mb-4 text-3xl group-hover:bg-purple-600 group-hover:text-white transition-colors">⚙️</div>
          <h3 className="text-xl font-bold text-gray-800">Settings</h3>
          <p className="text-sm text-gray-500 mt-2">Update your profile, password, and preferences.</p>
        </div>
      </div>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 px-6 py-4 flex gap-8 bg-gray-50/50">
          <button onClick={() => setActiveTab('upcoming')} className={`font-bold pb-2 border-b-2 transition-colors ${activeTab === 'upcoming' ? 'text-blue-600 border-blue-600' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>
            Upcoming Appointments
          </button>
          <button onClick={() => setActiveTab('past')} className={`font-bold pb-2 border-b-2 transition-colors ${activeTab === 'past' ? 'text-blue-600 border-blue-600' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>
            Past Visits
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          {activeTab === 'upcoming' && upcomingAppointments.length === 0 && <p className="text-gray-500 text-center py-4">No upcoming appointments.</p>}
          {activeTab === 'upcoming' && upcomingAppointments.map(app => (
            <div key={app.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-blue-200 hover:shadow-md transition-all">
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                  {app.doctorName ? app.doctorName.charAt(4) : '👨‍⚕️'}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-lg">{app.doctorName}</h4>
                  <p className="text-sm text-blue-600 font-medium">{app.specialty}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-left md:text-right bg-gray-50 p-3 rounded-lg">
                  <p className="font-bold text-gray-800">📅 {app.date}</p>
                  <p className="text-sm text-gray-600 mt-1">⏰ {app.time}</p>
                </div>
                <button onClick={() => handleCancelAppointment(app.id)} className="text-red-500 hover:text-red-700 font-bold text-xl px-2" title="Cancel Appointment">×</button>
              </div>
            </div>
          ))}

          {activeTab === 'past' && pastAppointments.length === 0 && <p className="text-gray-500 text-center py-4">No past visits found.</p>}
          {activeTab === 'past' && pastAppointments.map(app => (
            <div key={app.id} className="flex items-center justify-between p-5 bg-gray-50 rounded-xl border border-gray-200 opacity-75">
               <div>
                  <h4 className="font-bold text-gray-700 text-lg">{app.doctorName}</h4>
                  <p className="text-sm text-gray-500">{app.specialty}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-600">{app.date}</p>
                  <span className="inline-block mt-1 px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Completed</span>
                </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );

  const renderBookAppointment = () => (
    <main className="max-w-4xl mx-auto p-6 mt-6">
      <button onClick={() => setCurrentPage('dashboard')} className="text-blue-600 hover:underline mb-6 font-medium flex items-center">
        ← Back to Dashboard
      </button>
      <h2 className="text-3xl font-extrabold text-gray-800 mb-2">Book an Appointment</h2>
      <p className="text-gray-500 mb-8">Select a specialty and choose from our available medical experts.</p>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <input type="text" placeholder="Search by doctor name or specialty..." className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" />
        
        {doctors.length === 0 ? <p className="text-center text-gray-500 py-4">Loading doctors from Firebase...</p> : null}
        
        {doctors.map((doc, idx) => (
          <div key={idx} className="flex flex-col md:flex-row justify-between items-center p-5 border border-gray-100 rounded-xl hover:shadow-md transition">
            <div className="flex items-center gap-4 mb-4 md:mb-0 w-full">
              <div className="h-14 w-14 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">👨‍⚕️</div>
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{doc.name}</h4>
                <p className="text-sm text-indigo-600 font-medium">{doc.spec} • <span className="text-gray-500">{doc.exp}</span></p>
                <p className="text-xs text-gray-400 mt-1">{doc.time}</p>
              </div>
            </div>
            <button 
              onClick={() => handleBookAppointment(doc)}
              className="w-full md:w-auto px-6 py-2 bg-blue-50 text-blue-600 font-bold rounded-lg hover:bg-blue-600 hover:text-white transition"
            >
              Select Time
            </button>
          </div>
        ))}
      </div>
    </main>
  );

  const renderLogin = () => (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-100">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-2">Welcome Back</h2>
        <p className="text-center text-gray-500 mb-8">Please enter your details to sign in.</p>
        
        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input type="email" placeholder="patient@example.com" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
          </div>
          <button onClick={() => setCurrentPage('dashboard')} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-lg mt-4">
            Sign In
          </button>
        </form>
        
        <p className="text-center mt-6 text-gray-600">
          Don't have an account? <span onClick={() => setCurrentPage('signup')} className="text-blue-600 font-bold cursor-pointer hover:underline">Sign up</span>
        </p>
      </div>
    </div>
  );

  const renderSignup = () => (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-100">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-2">Create Account</h2>
        <p className="text-center text-gray-500 mb-8">Join MediBook to manage your health.</p>
        
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input type="text" placeholder="Farhan Ansari" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input type="email" placeholder="patient@example.com" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
          </div>
          <button onClick={() => setCurrentPage('dashboard')} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-lg mt-4">
            Create Account
          </button>
        </form>
        
        <p className="text-center mt-6 text-gray-600">
          Already have an account? <span onClick={() => setCurrentPage('login')} className="text-blue-600 font-bold cursor-pointer hover:underline">Log in</span>
        </p>
      </div>
    </div>
  );

  const renderMyDoctors = () => (
    <main className="max-w-4xl mx-auto p-6 mt-6">
      <button onClick={() => setCurrentPage('dashboard')} className="text-blue-600 hover:underline mb-6 font-medium flex items-center">
        ← Back to Dashboard
      </button>
      <h2 className="text-3xl font-extrabold text-gray-800 mb-8">My Saved Doctors</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
           <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center text-2xl">👩‍⚕️</div>
           <div>
             <h3 className="font-bold text-lg">Dr. Sarah</h3>
             <p className="text-blue-600 text-sm">Cardiology</p>
             <button className="mt-2 text-sm text-gray-500 hover:text-blue-600 border border-gray-200 px-3 py-1 rounded-md">View Profile</button>
           </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
           <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center text-2xl">👨‍⚕️</div>
           <div>
             <h3 className="font-bold text-lg">Dr. Aman</h3>
             <p className="text-green-600 text-sm">Dermatology</p>
             <button className="mt-2 text-sm text-gray-500 hover:text-blue-600 border border-gray-200 px-3 py-1 rounded-md">View Profile</button>
           </div>
        </div>
      </div>
    </main>
  );

  const renderSettings = () => (
    <main className="max-w-3xl mx-auto p-6 mt-6">
      <button onClick={() => setCurrentPage('dashboard')} className="text-blue-600 hover:underline mb-6 font-medium flex items-center">
        ← Back to Dashboard
      </button>
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Profile Settings</h2>
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div className="flex gap-4 mb-6 items-center">
            <div className="h-20 w-20 bg-gray-200 rounded-full flex items-center justify-center text-3xl">👤</div>
            <button className="text-blue-600 text-sm font-medium border border-blue-200 px-4 py-2 rounded-lg hover:bg-blue-50">Change Avatar</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input type="text" defaultValue="Farhan" className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input type="text" defaultValue="Ansari" className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" defaultValue="patient@example.com" className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 outline-none" />
            </div>
          </div>
          
          <button className="bg-gray-900 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-800 transition">
            Save Changes
          </button>
        </form>
      </div>
    </main>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      {renderNavbar()}
      {currentPage === 'dashboard' && renderDashboard()}
      {currentPage === 'login' && renderLogin()}
      {currentPage === 'signup' && renderSignup()}
      {currentPage === 'book' && renderBookAppointment()}
      {currentPage === 'doctors' && renderMyDoctors()}
      {currentPage === 'settings' && renderSettings()}
    </div>
  );
}

export default App;