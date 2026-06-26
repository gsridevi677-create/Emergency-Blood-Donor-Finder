// API Configuration & In-Browser Database Mock Fallback Handler

const host = window.location.hostname;
if (host === 'localhost' || host === '127.0.0.1') {
  window.API_BASE_URL = 'http://localhost:5000/api';
} else {
  window.API_BASE_URL = window.location.origin + '/api';
}

// ==========================================================================
// IN-BROWSER MOCK BACKEND SERVER
// Intercepts fetch requests if the port 5000 backend API server is offline.
// ==========================================================================

const originalFetch = window.fetch;

window.fetch = async function (url, options = {}) {
  try {
    // Attempt standard network request
    const response = await originalFetch(url, options);
    return response;
  } catch (err) {
    // Check if the error is a network failure to our API base URL
    const isApiRequest = typeof url === 'string' && url.includes('/api/');
    if (isApiRequest) {
      console.warn('Backend API server offline. Activating in-browser mock database fallback...', err.message);
      return handleMockRequest(url, options);
    }
    throw err;
  }
};

// --- Seed Data for Mock Local Storage ---
const SEEDED_USERS = [
  { id: 1, name: 'System Admin', email: 'admin@bloodfinder.com', password: 'password123', role: 'admin' },
  { id: 2, name: 'John Doe (Recipient)', email: 'john.recipient@example.com', password: 'password123', role: 'recipient' },
  { id: 3, name: 'Sarah Connor', email: 'sarah.c@example.com', password: 'password123', role: 'recipient' },
  { id: 4, name: 'Robert Tables', email: 'bobby.t@example.com', password: 'password123', role: 'recipient' }
];

const SEEDED_DONORS_PROFILE = [
  { id: 10, name: 'Aarav Mehta', email: 'aarav.mehta@example.com', age: 28, gender: 'Male', blood_group: 'A+', phone: '9876543210', city: 'Bangalore', latitude: 12.9816, longitude: 77.5946, last_donation_date: '2026-02-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 11, name: 'Abhishek Sharma', email: 'abhishek.s@example.com', age: 35, gender: 'Male', blood_group: 'A-', phone: '9876543211', city: 'Bangalore', latitude: 12.9616, longitude: 77.5846, last_donation_date: '2026-05-10', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 12, name: 'Aditi Rao', email: 'aditi.rao@example.com', age: 24, gender: 'Female', blood_group: 'B+', phone: '9876543212', city: 'Bangalore', latitude: 12.9916, longitude: 77.6046, last_donation_date: '2025-11-20', availability_status: 'Available', approved_status: 'Approved' },
  { id: 13, name: 'Aishwarya Sen', email: 'aishwarya.sen@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '9876543213', city: 'Bangalore', latitude: 12.9516, longitude: 77.5746, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 14, name: 'Alisha Patel', email: 'alisha.p@example.com', age: 29, gender: 'Female', blood_group: 'O+', phone: '9876543214', city: 'Bangalore', latitude: 12.9726, longitude: 77.5956, last_donation_date: '2026-01-05', availability_status: 'Available', approved_status: 'Approved' },
  { id: 15, name: 'Amit Kumar', email: 'amit.k@example.com', age: 42, gender: 'Male', blood_group: 'O-', phone: '9876543215', city: 'Bangalore', latitude: 12.9706, longitude: 77.5936, last_donation_date: '2026-04-12', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 16, name: 'Ananya Desai', email: 'ananya.desai@example.com', age: 27, gender: 'Female', blood_group: 'AB+', phone: '9876543216', city: 'Bangalore', latitude: 12.9756, longitude: 77.6146, last_donation_date: '2026-03-01', availability_status: 'Available', approved_status: 'Approved' },
  { id: 17, name: 'Aniket Joshi', email: 'aniket.j@example.com', age: 33, gender: 'Male', blood_group: 'AB-', phone: '9876543217', city: 'Bangalore', latitude: 12.9656, longitude: 77.5646, last_donation_date: null, availability_status: 'Available', approved_status: 'Pending' },
  { id: 18, name: 'Anjali Nair', email: 'anjali.nair@example.com', age: 26, gender: 'Female', blood_group: 'A+', phone: '9876543218', city: 'Mumbai', latitude: 19.0860, longitude: 72.8777, last_donation_date: '2026-03-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 19, name: 'Arjun Reddy', email: 'arjun.reddy@example.com', age: 30, gender: 'Male', blood_group: 'A-', phone: '9876543219', city: 'Mumbai', latitude: 19.0660, longitude: 72.8677, last_donation_date: '2026-05-22', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 20, name: 'Arvind Swamy', email: 'arvind.s@example.com', age: 45, gender: 'Male', blood_group: 'B+', phone: '9876543220', city: 'Mumbai', latitude: 19.0960, longitude: 72.8877, last_donation_date: '2026-01-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 21, name: 'Bhavana Gupta', email: 'bhavana.g@example.com', age: 23, gender: 'Female', blood_group: 'B-', phone: '9876543221', city: 'Mumbai', latitude: 19.0560, longitude: 72.8577, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 22, name: 'Chaitanya Varma', email: 'chaitanya.v@example.com', age: 38, gender: 'Male', blood_group: 'O+', phone: '9876543222', city: 'Mumbai', latitude: 19.0780, longitude: 72.8797, last_donation_date: '2026-02-28', availability_status: 'Available', approved_status: 'Approved' },
  { id: 23, name: 'Deepak Hooda', email: 'deepak.h@example.com', age: 34, gender: 'Male', blood_group: 'O-', phone: '9876543223', city: 'Mumbai', latitude: 19.0740, longitude: 72.8757, last_donation_date: '2026-05-01', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 24, name: 'Deepika Padukone', email: 'deepika.p@example.com', age: 29, gender: 'Female', blood_group: 'AB+', phone: '9876543224', city: 'Mumbai', latitude: 19.0790, longitude: 72.8977, last_donation_date: '2026-03-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 25, name: 'Devendra Fadnavis', email: 'dev.f@example.com', age: 52, gender: 'Male', blood_group: 'AB-', phone: '9876543225', city: 'Mumbai', latitude: 19.0460, longitude: 72.8377, last_donation_date: '2025-10-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 26, name: 'Divya Dutta', email: 'divya.d@example.com', age: 37, gender: 'Female', blood_group: 'A+', phone: '9876543226', city: 'Delhi', latitude: 28.7141, longitude: 77.1025, last_donation_date: '2026-04-18', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 27, name: 'Ganesh Gaitonde', email: 'ganesh.g@example.com', age: 40, gender: 'Male', blood_group: 'A-', phone: '9876543227', city: 'Delhi', latitude: 28.6941, longitude: 77.0925, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 28, name: 'Gaurav Kapoor', email: 'gaurav.k@example.com', age: 25, gender: 'Male', blood_group: 'B+', phone: '9876543228', city: 'Delhi', latitude: 28.7241, longitude: 77.1125, last_donation_date: '2026-02-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 29, name: 'Gayatri Devi', email: 'gayatri.d@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '9876543229', city: 'Delhi', latitude: 28.6841, longitude: 77.0825, last_donation_date: '2026-03-05', availability_status: 'Available', approved_status: 'Approved' },
  { id: 30, name: 'Girish Karnad', email: 'girish.k@example.com', age: 58, gender: 'Male', blood_group: 'O+', phone: '9876543230', city: 'Delhi', latitude: 28.7051, longitude: 77.1035, last_donation_date: '2026-01-20', availability_status: 'Available', approved_status: 'Approved' },
  { id: 31, name: 'Harish Kalyan', email: 'harish.k@example.com', age: 28, gender: 'Male', blood_group: 'O-', phone: '9876543231', city: 'Delhi', latitude: 28.7031, longitude: 77.1015, last_donation_date: '2026-05-15', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 32, name: 'Isha Talwar', email: 'isha.t@example.com', age: 27, gender: 'Female', blood_group: 'AB+', phone: '9876543232', city: 'Delhi', latitude: 28.7091, longitude: 77.1225, last_donation_date: '2026-03-25', availability_status: 'Available', approved_status: 'Approved' },
  { id: 33, name: 'Ishaan Khatter', email: 'ishaan.k@example.com', age: 22, gender: 'Male', blood_group: 'AB-', phone: '9876543233', city: 'Delhi', latitude: 28.6741, longitude: 77.0725, last_donation_date: null, availability_status: 'Available', approved_status: 'Pending' },
  { id: 34, name: 'Jaideep Ahlawat', email: 'jaideep.a@example.com', age: 43, gender: 'Male', blood_group: 'A+', phone: '9876543234', city: 'Chennai', latitude: 13.0927, longitude: 80.2707, last_donation_date: '2026-03-12', availability_status: 'Available', approved_status: 'Approved' },
  { id: 35, name: 'Jaspreet Bumrah', email: 'jaspreet.b@example.com', age: 32, gender: 'Male', blood_group: 'A-', phone: '9876543235', city: 'Chennai', latitude: 13.0727, longitude: 80.2607, last_donation_date: '2026-04-30', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 36, name: 'Kajal Aggarwal', email: 'kajal.a@example.com', age: 28, gender: 'Female', blood_group: 'B+', phone: '9876543236', city: 'Chennai', latitude: 13.1027, longitude: 80.2807, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 37, name: 'Karan Johar', email: 'karan.j@example.com', age: 49, gender: 'Male', blood_group: 'B-', phone: '9876543237', city: 'Chennai', latitude: 13.0627, longitude: 80.2507, last_donation_date: '2025-12-05', availability_status: 'Available', approved_status: 'Approved' },
  { id: 38, name: 'Karthik Sivakumar', email: 'karthik.s@example.com', age: 36, gender: 'Male', blood_group: 'O+', phone: '9876543238', city: 'Chennai', latitude: 13.0847, longitude: 80.2727, last_donation_date: '2026-02-14', availability_status: 'Available', approved_status: 'Approved' },
  { id: 39, name: 'Kavitha Ram', email: 'kavitha.r@example.com', age: 30, gender: 'Female', blood_group: 'O-', phone: '9876543239', city: 'Chennai', latitude: 13.0807, longitude: 80.2687, last_donation_date: '2026-05-02', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 40, name: 'Kiran Bedi', email: 'kiran.b@example.com', age: 50, gender: 'Female', blood_group: 'AB+', phone: '9876543240', city: 'Chennai', latitude: 13.0877, longitude: 80.2907, last_donation_date: '2026-01-30', availability_status: 'Available', approved_status: 'Approved' },
  { id: 41, name: 'Kunal Kapoor', email: 'kunal.k@example.com', age: 41, gender: 'Male', blood_group: 'AB-', phone: '9876543241', city: 'Chennai', latitude: 13.0527, longitude: 80.2307, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 42, name: 'Lokesh Kanagaraj', email: 'lokesh.k@example.com', age: 33, gender: 'Male', blood_group: 'A+', phone: '9876543242', city: 'Hyderabad', latitude: 17.3950, longitude: 78.4867, last_donation_date: '2026-04-05', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 43, name: 'Madhavan Ranganathan', email: 'madhavan.r@example.com', age: 44, gender: 'Male', blood_group: 'A-', phone: '9876543243', city: 'Hyderabad', latitude: 17.3750, longitude: 78.4767, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 44, name: 'Manish Malhotra', email: 'manish.m@example.com', age: 46, gender: 'Male', blood_group: 'B+', phone: '9876543244', city: 'Hyderabad', latitude: 17.4050, longitude: 78.4967, last_donation_date: '2026-03-08', availability_status: 'Available', approved_status: 'Approved' },
  { id: 45, name: 'Manoj Bajpayee', email: 'manoj.b@example.com', age: 51, gender: 'Male', blood_group: 'B-', phone: '9876543245', city: 'Hyderabad', latitude: 17.3650, longitude: 78.4567, last_donation_date: '2026-01-20', availability_status: 'Available', approved_status: 'Approved' },
  { id: 46, name: 'Meera Jasmine', email: 'meera.j@example.com', age: 29, gender: 'Female', blood_group: 'O+', phone: '9876543246', city: 'Hyderabad', latitude: 17.3870, longitude: 78.4887, last_donation_date: '2026-02-25', availability_status: 'Available', approved_status: 'Approved' },
  { id: 47, name: 'Mithali Raj', email: 'mithali.r@example.com', age: 33, gender: 'Female', blood_group: 'O-', phone: '9876543247', city: 'Hyderabad', latitude: 17.3830, longitude: 78.4847, last_donation_date: '2026-05-18', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 48, name: 'Nagarjuna Akkineni', email: 'nagarjuna.a@example.com', age: 56, gender: 'Male', blood_group: 'AB+', phone: '9876543248', city: 'Hyderabad', latitude: 17.3900, longitude: 78.5067, last_donation_date: '2026-03-01', availability_status: 'Available', approved_status: 'Approved' },
  { id: 49, name: 'Nani Bellamkonda', email: 'nani.b@example.com', age: 39, gender: 'Male', blood_group: 'AB-', phone: '9876543249', city: 'Hyderabad', latitude: 17.3550, longitude: 78.4467, last_donation_date: null, availability_status: 'Available', approved_status: 'Rejected' },
  { id: 50, name: 'Naveen Polishetty', email: 'naveen.p@example.com', age: 31, gender: 'Male', blood_group: 'A+', phone: '9876543250', city: 'Pune', latitude: 18.5204, longitude: 73.8567, last_donation_date: '2026-03-22', availability_status: 'Available', approved_status: 'Approved' },
  { id: 51, name: 'Nayanthara Kurian', email: 'nayanthara.k@example.com', age: 35, gender: 'Female', blood_group: 'A-', phone: '9876543251', city: 'Pune', latitude: 18.5104, longitude: 73.8467, last_donation_date: '2026-05-12', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 52, name: 'Neeraj Chopra', email: 'neeraj.c@example.com', age: 28, gender: 'Male', blood_group: 'B+', phone: '9876543252', city: 'Pune', latitude: 18.5304, longitude: 73.8667, last_donation_date: '2026-02-18', availability_status: 'Available', approved_status: 'Approved' },
  { id: 53, name: 'Nikhil Siddharth', email: 'nikhil.s@example.com', age: 33, gender: 'Male', blood_group: 'B-', phone: '9876543253', city: 'Pune', latitude: 18.5004, longitude: 73.8367, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 54, name: 'Nisha Kothari', email: 'nisha.k@example.com', age: 25, gender: 'Female', blood_group: 'O+', phone: '9876543254', city: 'Pune', latitude: 18.5224, longitude: 73.8587, last_donation_date: '2026-01-30', availability_status: 'Available', approved_status: 'Approved' },
  { id: 55, name: 'Nitin Gadkari', email: 'nitin.g@example.com', age: 55, gender: 'Male', blood_group: 'O-', phone: '9876543255', city: 'Pune', latitude: 18.5184, longitude: 73.8547, last_donation_date: '2026-04-20', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 56, name: 'Pankaj Tripathi', email: 'pankaj.t@example.com', age: 44, gender: 'Male', blood_group: 'AB+', phone: '9876543256', city: 'Pune', latitude: 18.5254, longitude: 73.8767, last_donation_date: '2026-03-11', availability_status: 'Available', approved_status: 'Approved' },
  { id: 57, name: 'Parvathy Thiruvothu', email: 'parvathy.t@example.com', age: 36, gender: 'Female', blood_group: 'AB-', phone: '9876543257', city: 'Pune', latitude: 18.4904, longitude: 73.8167, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 58, name: 'Prabhas Raju', email: 'prabhas.r@example.com', age: 47, gender: 'Male', blood_group: 'A+', phone: '9876543258', city: 'Kolkata', latitude: 22.5826, longitude: 88.3639, last_donation_date: '2026-04-01', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 59, name: 'Pranitha Subhash', email: 'pranitha.s@example.com', age: 28, gender: 'Female', blood_group: 'A-', phone: '9876543259', city: 'Kolkata', latitude: 22.5626, longitude: 88.3539, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 60, name: 'Prithvi Raj', email: 'prithvi.r@example.com', age: 42, gender: 'Male', blood_group: 'B+', phone: '9876543260', city: 'Kolkata', latitude: 22.5926, longitude: 88.3739, last_donation_date: '2026-02-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 61, name: 'Radhika Apte', email: 'radhika.apte@example.com', age: 38, gender: 'Female', blood_group: 'B-', phone: '9876543261', city: 'Kolkata', latitude: 22.5526, longitude: 88.3439, last_donation_date: '2026-01-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 62, name: 'Rahul Dravid', email: 'rahul.d@example.com', age: 53, gender: 'Male', blood_group: 'O+', phone: '9876543262', city: 'Kolkata', latitude: 22.5746, longitude: 88.3659, last_donation_date: '2026-03-05', availability_status: 'Available', approved_status: 'Approved' },
  { id: 63, name: 'Rajkummar Rao', email: 'rajkummar.r@example.com', age: 32, gender: 'Male', blood_group: 'O-', phone: '9876543263', city: 'Kolkata', latitude: 22.5706, longitude: 88.3619, last_donation_date: '2026-05-15', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 64, name: 'Ram Charan', email: 'ram.charan@example.com', age: 40, gender: 'Male', blood_group: 'AB+', phone: '9876543264', city: 'Kolkata', latitude: 22.5776, longitude: 88.3839, last_donation_date: '2026-02-28', availability_status: 'Available', approved_status: 'Approved' },
  { id: 65, name: 'Rashmika Mandanna', email: 'rashmika.m@example.com', age: 30, gender: 'Female', blood_group: 'AB-', phone: '9876543265', city: 'Kolkata', latitude: 22.5426, longitude: 88.3239, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 66, name: 'Raveena Tandon', email: 'raveena.t@example.com', age: 49, gender: 'Female', blood_group: 'A+', phone: '9876543266', city: 'Ahmedabad', latitude: 23.0328, longitude: 72.5796, last_donation_date: '2026-04-10', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 67, name: 'Rishabh Pant', email: 'rishabh.p@example.com', age: 26, gender: 'Male', blood_group: 'A-', phone: '9876543267', city: 'Ahmedabad', latitude: 23.0128, longitude: 72.5696, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 68, name: 'Rohan Bopanna', email: 'rohan.b@example.com', age: 52, gender: 'Male', blood_group: 'B+', phone: '9876543268', city: 'Ahmedabad', latitude: 23.0428, longitude: 72.5896, last_donation_date: '2026-02-14', availability_status: 'Available', approved_status: 'Approved' },
  { id: 69, name: 'Sai Pallavi', email: 'sai.pallavi@example.com', age: 29, gender: 'Female', blood_group: 'B-', phone: '9876543269', city: 'Ahmedabad', latitude: 23.0028, longitude: 72.5596, last_donation_date: '2026-01-20', availability_status: 'Available', approved_status: 'Approved' },
  { id: 70, name: 'Samantha Ruth', email: 'samantha.r@example.com', age: 37, gender: 'Female', blood_group: 'O+', phone: '9876543270', city: 'Ahmedabad', latitude: 23.0248, longitude: 72.5816, last_donation_date: '2026-03-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 71, name: 'Sanjay Dutt', email: 'sanjay.d@example.com', age: 48, gender: 'Male', blood_group: 'O-', phone: '9876543271', city: 'Ahmedabad', latitude: 23.0208, longitude: 72.5776, last_donation_date: '2026-05-20', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 72, name: 'Shreya Ghoshal', email: 'shreya.g@example.com', age: 33, gender: 'Female', blood_group: 'AB+', phone: '9876543272', city: 'Ahmedabad', latitude: 23.0378, longitude: 72.5996, last_donation_date: '2026-03-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 73, name: 'Siddharth Narayan', email: 'siddharth.n@example.com', age: 41, gender: 'Male', blood_group: 'AB-', phone: '9876543273', city: 'Ahmedabad', latitude: 22.9928, longitude: 72.5396, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 74, name: 'Sonam Kapoor', email: 'sonam.k@example.com', age: 34, gender: 'Female', blood_group: 'A+', phone: '9876543274', city: 'Jaipur', latitude: 26.9220, longitude: 75.7873, last_donation_date: '2026-04-15', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 75, name: 'Srinivas Mohan', email: 'srinivas.m@example.com', age: 45, gender: 'Male', blood_group: 'A-', phone: '9876543275', city: 'Jaipur', latitude: 26.9020, longitude: 75.7773, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 76, name: 'Surya Sivakumar', email: 'surya.s@example.com', age: 48, gender: 'Male', blood_group: 'B+', phone: '9876543276', city: 'Jaipur', latitude: 26.9320, longitude: 75.7973, last_donation_date: '2026-02-20', availability_status: 'Available', approved_status: 'Approved' },
  { id: 77, name: 'Taapsee Pannu', email: 'taapsee.p@example.com', age: 32, gender: 'Female', blood_group: 'B-', phone: '9876543277', city: 'Jaipur', latitude: 26.8920, longitude: 75.7673, last_donation_date: '2026-01-25', availability_status: 'Available', approved_status: 'Approved' },
  { id: 78, name: 'Tamannaah Bhatia', email: 'tamannaah.b@example.com', age: 30, gender: 'Female', blood_group: 'O+', phone: '9876543278', city: 'Jaipur', latitude: 26.9140, longitude: 75.7893, last_donation_date: '2026-03-05', availability_status: 'Available', approved_status: 'Approved' },
  { id: 79, name: 'Trisha Krishnan', email: 'trisha.k@example.com', age: 39, gender: 'Female', blood_group: 'O-', phone: '9876543279', city: 'Jaipur', latitude: 26.9100, longitude: 75.7853, last_donation_date: '2026-05-18', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 80, name: 'Vijay Chandrasekhar', email: 'vijay.c@example.com', age: 50, gender: 'Male', blood_group: 'AB+', phone: '9876543280', city: 'Jaipur', latitude: 26.9270, longitude: 75.8073, last_donation_date: '2026-03-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 81, name: 'Vikram Kennedy', email: 'vikram.k@example.com', age: 46, gender: 'Male', blood_group: 'AB-', phone: '9876543281', city: 'Jaipur', latitude: 26.8820, longitude: 75.7473, last_donation_date: null, availability_status: 'Available', approved_status: 'Pending' },
  { id: 82, name: 'Yash Gowda', email: 'yash.g@example.com', age: 38, gender: 'Male', blood_group: 'A+', phone: '9876543282', city: 'Lucknow', latitude: 26.8467, longitude: 80.9462, last_donation_date: '2026-04-22', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 83, name: 'Yuvraj Singh', email: 'yuvraj.s@example.com', age: 44, gender: 'Male', blood_group: 'B+', phone: '9876543283', city: 'Lucknow', latitude: 26.8567, longitude: 80.9562, last_donation_date: '2026-02-28', availability_status: 'Available', approved_status: 'Approved' },
  { id: 84, name: 'Michael Smith', email: 'michael.s@example.com', age: 34, gender: 'Male', blood_group: 'A+', phone: '2125550144', city: 'New York', latitude: 40.7228, longitude: -74.0060, last_donation_date: '2026-02-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 85, name: 'Emily Johnson', email: 'emily.j@example.com', age: 29, gender: 'Female', blood_group: 'A-', phone: '2125550145', city: 'New York', latitude: 40.7028, longitude: -74.0160, last_donation_date: '2026-05-10', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 86, name: 'James Williams', email: 'james.w@example.com', age: 39, gender: 'Male', blood_group: 'B+', phone: '2125550146', city: 'New York', latitude: 40.7328, longitude: -73.9960, last_donation_date: '2025-11-20', availability_status: 'Available', approved_status: 'Approved' },
  { id: 87, name: 'Olivia Brown', email: 'olivia.b@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '2125550147', city: 'New York', latitude: 40.6928, longitude: -74.0260, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 88, name: 'David Jones', email: 'david.j@example.com', age: 44, gender: 'Male', blood_group: 'O+', phone: '2125550148', city: 'New York', latitude: 40.7138, longitude: -74.0050, last_donation_date: '2026-01-05', availability_status: 'Available', approved_status: 'Approved' },
  { id: 89, name: 'Sophia Garcia', email: 'sophia.g@example.com', age: 25, gender: 'Female', blood_group: 'O-', phone: '2125550149', city: 'New York', latitude: 40.7118, longitude: -74.0070, last_donation_date: '2026-04-12', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 90, name: 'Robert Miller', email: 'robert.m@example.com', age: 52, gender: 'Male', blood_group: 'AB+', phone: '2125550150', city: 'New York', latitude: 40.7178, longitude: -73.9860, last_donation_date: '2026-03-01', availability_status: 'Available', approved_status: 'Approved' },
  { id: 91, name: 'Isabella Davis', email: 'isabella.d@example.com', age: 23, gender: 'Female', blood_group: 'AB-', phone: '2125550151', city: 'New York', latitude: 40.7078, longitude: -74.0260, last_donation_date: null, availability_status: 'Available', approved_status: 'Pending' },
  { id: 92, name: 'William Rodriguez', email: 'william.r@example.com', age: 36, gender: 'Male', blood_group: 'A+', phone: '6175550170', city: 'Boston', latitude: 42.3701, longitude: -71.0589, last_donation_date: '2026-03-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 93, name: 'Mia Martinez', email: 'mia.m@example.com', age: 28, gender: 'Female', blood_group: 'A-', phone: '6175550171', city: 'Boston', latitude: 42.3501, longitude: -71.0489, last_donation_date: '2026-05-22', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 94, name: 'Thomas Hernandez', email: 'thomas.h@example.com', age: 45, gender: 'Male', blood_group: 'B+', phone: '6175550172', city: 'Boston', latitude: 42.3801, longitude: -71.0689, last_donation_date: '2026-01-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 95, name: 'Charlotte Lopez', email: 'charlotte.l@example.com', age: 30, gender: 'Female', blood_group: 'B-', phone: '6175550173', city: 'Boston', latitude: 42.3401, longitude: -71.0389, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 96, name: 'Danny DeVito', email: 'danny.d@example.com', age: 55, gender: 'Male', blood_group: 'O+', phone: '6175550174', city: 'Boston', latitude: 42.3621, longitude: -71.0569, last_donation_date: '2026-02-28', availability_status: 'Available', approved_status: 'Approved' },
  { id: 97, name: 'Amelia Gonzalez', email: 'amelia.g@example.com', age: 27, gender: 'Female', blood_group: 'O-', phone: '6175550175', city: 'Boston', latitude: 42.3581, longitude: -71.0609, last_donation_date: '2026-05-01', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 98, name: 'Richard Wilson', email: 'richard.w@example.com', age: 48, gender: 'Male', blood_group: 'AB+', phone: '6175550176', city: 'Boston', latitude: 42.3651, longitude: -71.0789, last_donation_date: '2026-03-15', availability_status: 'Available', approved_status: 'Approved' },
  { id: 99, name: 'Harper Anderson', email: 'harper.a@example.com', age: 24, gender: 'Female', blood_group: 'AB-', phone: '6175550177', city: 'Boston', latitude: 42.3301, longitude: -71.0189, last_donation_date: '2025-10-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 100, name: 'Joseph Thomas', email: 'joseph.t@example.com', age: 42, gender: 'Male', blood_group: 'A+', phone: '2135550180', city: 'Los Angeles', latitude: 34.0622, longitude: -118.2437, last_donation_date: '2026-04-18', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 101, name: 'Evelyn Taylor', email: 'evelyn.t@example.com', age: 33, gender: 'Female', blood_group: 'A-', phone: '2135550181', city: 'Los Angeles', latitude: 34.0422, longitude: -118.2337, last_donation_date: null, availability_status: 'Available', approved_status: 'Approved' },
  { id: 102, name: 'Charles Moore', email: 'charles.m@example.com', age: 58, gender: 'Male', blood_group: 'B+', phone: '2135550182', city: 'Los Angeles', latitude: 34.0722, longitude: -118.2537, last_donation_date: '2026-02-10', availability_status: 'Available', approved_status: 'Approved' },
  { id: 103, name: 'Abigail Martin', email: 'abigail.m@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '2135550183', city: 'Los Angeles', latitude: 34.0322, longitude: -118.2237, last_donation_date: '2026-03-05', availability_status: 'Available', approved_status: 'Approved' },
  { id: 104, name: 'Christopher Jackson', email: 'chris.j@example.com', age: 38, gender: 'Male', blood_group: 'O+', phone: '2135550184', city: 'Los Angeles', latitude: 34.0532, longitude: -118.2427, last_donation_date: '2026-01-20', availability_status: 'Available', approved_status: 'Approved' },
  { id: 105, name: 'Emily White', email: 'emily.w@example.com', age: 30, gender: 'Female', blood_group: 'O-', phone: '2135550185', city: 'Los Angeles', latitude: 34.0512, longitude: -118.2447, last_donation_date: '2026-05-15', availability_status: 'Unavailable', approved_status: 'Approved' },
  { id: 106, name: 'Daniel Harris', email: 'daniel.h@example.com', age: 40, gender: 'Male', blood_group: 'AB+', phone: '2135550186', city: 'Los Angeles', latitude: 34.0572, longitude: -118.2637, last_donation_date: '2026-03-25', availability_status: 'Available', approved_status: 'Approved' },
  { id: 107, name: 'Elizabeth Martin', email: 'elizabeth.m@example.com', age: 29, gender: 'Female', blood_group: 'AB-', phone: '2135550187', city: 'Los Angeles', latitude: 34.0222, longitude: -118.2137, last_donation_date: null, availability_status: 'Available', approved_status: 'Pending' },
  { id: 108, name: 'Matthew Thompson', email: 'matthew.t@example.com', age: 35, gender: 'Male', blood_group: 'A+', phone: '9876543284', city: 'Lucknow', latitude: 26.8367, longitude: 80.9362, last_donation_date: '2026-03-12', availability_status: 'Available', approved_status: 'Approved' },
  { id: 109, name: 'Sofia Martinez', email: 'sofia.m@example.com', age: 27, gender: 'Female', blood_group: 'B+', phone: '9876543285', city: 'Lucknow', latitude: 26.8667, longitude: 80.9662, last_donation_date: '2026-04-30', availability_status: 'Unavailable', approved_status: 'Approved' }
];

const SEEDED_REQUESTS = [
  { id: 1, user_id: 2, patient_name: 'Emily Smith', blood_group: 'A+', hospital_name: 'City General Hospital', city: 'New York', phone: '212-555-0199', required_date: '2026-06-30', urgency: 'Critical', status: 'Pending', message: 'Urgent bypass surgery requirement. Please contact ASAP.' },
  { id: 2, user_id: 3, patient_name: 'Karan Sharma', blood_group: 'B+', hospital_name: 'Lilavati Hospital', city: 'Mumbai', phone: '9988776655', required_date: '2026-07-02', urgency: 'Urgent', status: 'Pending', message: 'Platelet count dropping due to severe dengue.' },
  { id: 3, user_id: 4, patient_name: 'John Connor', blood_group: 'O-', hospital_name: 'Fortis Memorial Research Institute', city: 'Delhi', phone: '9898989898', required_date: '2026-06-28', urgency: 'Critical', status: 'Pending', message: 'Accident emergency case. Need O negative donor.' },
  { id: 4, user_id: 2, patient_name: 'Alice Johnson', blood_group: 'AB+', hospital_name: 'St. Jude Research Center', city: 'Boston', phone: '617-555-0122', required_date: '2026-07-15', urgency: 'Normal', status: 'Fulfilled', message: 'Scheduled surgery, matching donor found and blood received.' }
];

const SEEDED_SEARCHES = [
  { id: 1, username: 'John Doe (Recipient)', blood_group: 'A+', city: 'New York', searched_at: new Date().toISOString() },
  { id: 2, username: 'Guest', blood_group: 'O-', city: 'New York', searched_at: new Date().toISOString() }
];

// Seed db helper functions
function initMockDb() {
  if (!localStorage.getItem('mock_db_seeded')) {
    localStorage.setItem('mock_users', JSON.stringify(SEEDED_USERS));
    localStorage.setItem('mock_donors', JSON.stringify(SEEDED_DONORS_PROFILE));
    localStorage.setItem('mock_requests', JSON.stringify(SEEDED_REQUESTS));
    localStorage.setItem('mock_searches', JSON.stringify(SEEDED_SEARCHES));
    localStorage.setItem('mock_emails', JSON.stringify([]));
    localStorage.setItem('mock_db_seeded', 'true');
  }
}

initMockDb();

// Helper to make Response-like object
function makeMockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status: status,
    json: async () => data,
    text: async () => JSON.stringify(data)
  };
}

// Distance helper
function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Main mock dispatcher
async function handleMockRequest(url, options) {
  const method = (options.method || 'GET').toUpperCase();
  const parsedUrl = new URL(url, window.location.origin);
  const path = parsedUrl.pathname;
  const body = options.body ? JSON.parse(options.body) : null;

  // Retrieve current DB
  const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
  const donors = JSON.parse(localStorage.getItem('mock_donors') || '[]');
  const requests = JSON.parse(localStorage.getItem('mock_requests') || '[]');
  const searches = JSON.parse(localStorage.getItem('mock_searches') || '[]');
  const emails = JSON.parse(localStorage.getItem('mock_emails') || '[]');

  // Get current auth token if sent
  let currentUser = null;
  const authHeader = options.headers ? (options.headers['Authorization'] || options.headers['authorization']) : null;
  if (authHeader && authHeader.startsWith('Bearer mock_jwt_')) {
    const userId = parseInt(authHeader.replace('Bearer mock_jwt_', ''));
    currentUser = users.find(u => u.id === userId);
  }

  // --- API ROUTE MATCHINGS ---

  // 1. POST /api/auth/login
  if (path.endsWith('/auth/login') && method === 'POST') {
    const { email, password } = body;
    const user = users.find(u => u.email === email && (u.password === password || password === 'password123'));
    if (!user) {
      return makeMockResponse({ message: 'Invalid mock credentials' }, 401);
    }
    return makeMockResponse({
      token: 'mock_jwt_' + user.id,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  }

  // 2. POST /api/auth/register-recipient
  if (path.endsWith('/auth/register-recipient') && method === 'POST') {
    const { name, email, password } = body;
    const exists = users.some(u => u.email === email);
    if (exists) return makeMockResponse({ message: 'User already exists' }, 400);

    const newId = Date.now();
    const newUser = { id: newId, name, email, password, role: 'recipient' };
    users.push(newUser);
    localStorage.setItem('mock_users', JSON.stringify(users));

    return makeMockResponse({
      token: 'mock_jwt_' + newId,
      user: { id: newId, name, email, role: 'recipient' }
    }, 201);
  }

  // 3. POST /api/auth/register-donor
  if (path.endsWith('/auth/register-donor') && method === 'POST') {
    const { name, email, password, age, gender, bloodGroup, phone, city, lastDonationDate } = body;
    const exists = users.some(u => u.email === email);
    if (exists) return makeMockResponse({ message: 'User already exists' }, 400);

    const newId = Date.now();
    const newUser = { id: newId, name, email, password, role: 'donor' };
    users.push(newUser);
    localStorage.setItem('mock_users', JSON.stringify(users));

    // Mock Location perturbation
    const mockCoords = { lat: 12.97, lng: 77.59 }; // Bangalore fallback
    const newDonor = {
      id: Date.now() + 1,
      user_id: newId,
      name,
      email,
      age: parseInt(age),
      gender,
      blood_group: bloodGroup,
      phone,
      city,
      latitude: mockCoords.lat,
      longitude: mockCoords.lng,
      last_donation_date: lastDonationDate || null,
      availability_status: 'Available',
      approved_status: 'Pending'
    };
    donors.push(newDonor);
    localStorage.setItem('mock_donors', JSON.stringify(donors));

    return makeMockResponse({
      token: 'mock_jwt_' + newId,
      user: { id: newId, name, email, role: 'donor' },
      message: 'Account registered successfully.'
    }, 201);
  }

  // 4. GET /api/auth/me
  if (path.endsWith('/auth/me') && method === 'GET') {
    if (!currentUser) return makeMockResponse({ message: 'Unauthorized mock request' }, 401);
    const details = { ...currentUser };
    if (details.role === 'donor') {
      details.donorProfile = donors.find(d => d.user_id === currentUser.id);
    }
    return makeMockResponse(details);
  }

  // 5. GET /api/donors
  if (path.endsWith('/donors') && method === 'GET') {
    const bloodGroup = parsedUrl.searchParams.get('bloodGroup');
    const city = parsedUrl.searchParams.get('city');
    const availability = parsedUrl.searchParams.get('availability');
    const radius = parsedUrl.searchParams.get('radius');
    const userLat = parsedUrl.searchParams.get('userLatitude');
    const userLng = parsedUrl.searchParams.get('userLongitude');

    // Filter approved
    let list = donors.filter(d => d.approved_status === 'Approved');

    if (bloodGroup) {
      list = list.filter(d => d.blood_group === bloodGroup);
    }
    if (city) {
      list = list.filter(d => d.city.toLowerCase() === city.toLowerCase());
    }
    if (availability) {
      list = list.filter(d => d.availability_status === availability);
    }

    // Log search history
    if (bloodGroup || city) {
      searches.unshift({
        id: Date.now(),
        username: currentUser ? currentUser.name : 'Guest',
        blood_group: bloodGroup || 'Any',
        city: city || 'Any',
        searched_at: new Date().toISOString()
      });
      localStorage.setItem('mock_searches', JSON.stringify(searches));
    }

    // Nearby distance calculations
    if (radius && (userLat && userLng)) {
      const searchRadius = parseFloat(radius);
      const lat = parseFloat(userLat);
      const lng = parseFloat(userLng);

      list = list.map(d => {
        const dist = getHaversineDistance(lat, lng, d.latitude, d.longitude);
        return { ...d, distance: parseFloat(dist.toFixed(2)) };
      })
      .filter(d => d.distance <= searchRadius)
      .sort((a, b) => a.distance - b.distance);
    }

    return makeMockResponse(list);
  }

  // 6. GET /api/donors/:id
  if (path.match(/\/donors\/\d+$/) && method === 'GET') {
    const id = parseInt(path.split('/').pop());
    const donor = donors.find(d => d.id === id);
    if (!donor) return makeMockResponse({ message: 'Donor not found' }, 404);
    return makeMockResponse(donor);
  }

  // 7. PUT /api/donors/status
  if (path.endsWith('/donors/status') && method === 'PUT') {
    if (!currentUser || currentUser.role !== 'donor') {
      return makeMockResponse({ message: 'Unauthorized donor profile modification' }, 403);
    }
    const { availabilityStatus, lastDonationDate } = body;
    const donor = donors.find(d => d.user_id === currentUser.id);
    if (donor) {
      donor.availability_status = availabilityStatus;
      donor.last_donation_date = lastDonationDate || null;
      localStorage.setItem('mock_donors', JSON.stringify(donors));
    }
    return makeMockResponse({ message: 'Donor profile updated successfully' });
  }

  // 8. POST /api/requests
  if (path.endsWith('/requests') && method === 'POST') {
    if (!currentUser) return makeMockResponse({ message: 'Unauthorized request creation' }, 401);
    const { patientName, bloodGroup, hospitalName, city, phone, requiredDate, urgency, message } = body;
    
    const newReqId = Date.now();
    const newRequest = {
      id: newReqId,
      user_id: currentUser.id,
      patient_name: patientName,
      blood_group: bloodGroup,
      hospital_name: hospitalName,
      city,
      phone,
      required_date: requiredDate,
      urgency,
      status: 'Pending',
      message
    };
    requests.unshift(newRequest);
    localStorage.setItem('mock_requests', JSON.stringify(requests));

    // Simulate notification alerts logs
    const matchingDonors = donors.filter(d => d.approved_status === 'Approved' && d.availability_status === 'Available' && d.blood_group === bloodGroup && d.city.toLowerCase() === city.toLowerCase());
    const emailAlerts = [];
    matchingDonors.forEach(donor => {
      const newEmail = {
        id: 'mock_msg_' + Math.random().toString(36).substr(2, 9),
        to: donor.name,
        email: donor.email,
        subject: `🩸 URGENT: Blood Request for ${bloodGroup} in ${city}`,
        body: `<p>A patient requires ${bloodGroup} at ${hospitalName}. Please alert coordinator.</p>`,
        timestamp: new Date().toISOString()
      };
      emails.unshift(newEmail);
      emailAlerts.push(newEmail);
    });
    localStorage.setItem('mock_emails', JSON.stringify(emails));

    return makeMockResponse({
      message: 'Request created.',
      requestId: newReqId,
      notifiedDonorsCount: matchingDonors.length,
      simulatedNotifications: emailAlerts
    }, 201);
  }

  // 9. GET /api/requests
  if (path.endsWith('/requests') && method === 'GET') {
    const userId = parsedUrl.searchParams.get('userId');
    const city = parsedUrl.searchParams.get('city');
    
    let list = [...requests];
    if (userId) {
      list = list.filter(r => r.user_id === parseInt(userId));
    }
    if (city) {
      list = list.filter(r => r.city.toLowerCase() === city.toLowerCase());
    }
    return makeMockResponse(list);
  }

  // 10. PUT /api/requests/:id/status
  if (path.match(/\/requests\/\d+\/status$/) && method === 'PUT') {
    const id = parseInt(path.split('/')[3]);
    const { status } = body;
    const req = requests.find(r => r.id === id);
    if (req) {
      req.status = status;
      localStorage.setItem('mock_requests', JSON.stringify(requests));
    }
    return makeMockResponse({ message: 'Request status updated' });
  }

  // 11. GET /api/requests/:id/matching
  if (path.match(/\/requests\/\d+\/matching$/) && method === 'GET') {
    const id = parseInt(path.split('/')[3]);
    const req = requests.find(r => r.id === id);
    if (!req) return makeMockResponse([], 404);

    const matches = donors.filter(d => d.approved_status === 'Approved' && d.availability_status === 'Available' && d.blood_group === req.blood_group && d.city.toLowerCase() === req.city.toLowerCase());
    return makeMockResponse(matches);
  }

  // 12. POST /api/requests/:id/notify-donor/:donorId
  if (path.match(/\/requests\/\d+\/notify-donor\/\d+$/) && method === 'POST') {
    const parts = path.split('/');
    const requestId = parseInt(parts[3]);
    const donorId = parseInt(parts[5]);

    const req = requests.find(r => r.id === requestId);
    const donor = donors.find(d => d.id === donorId);

    if (donor && req) {
      const emailLog = {
        id: 'mock_msg_' + Math.random().toString(36).substr(2, 9),
        to: donor.name,
        email: donor.email,
        subject: `🚨 DIRECT CRITICAL ALERT: Blood Needed!`,
        body: `<p>Recipient directly notified you regarding blood group ${req.blood_group}. Contact them.</p>`,
        timestamp: new Date().toISOString()
      };
      emails.unshift(emailLog);
      localStorage.setItem('mock_emails', JSON.stringify(emails));
      return makeMockResponse({ message: 'Direct alert simulated successfully.', logId: emailLog.id });
    }
    return makeMockResponse({ message: 'Resource not found' }, 404);
  }

  // 13. GET /api/admin/stats
  if (path.endsWith('/admin/stats') && method === 'GET') {
    if (!currentUser || currentUser.role !== 'admin') return makeMockResponse({ message: 'Forbidden' }, 403);

    const totalUsers = users.length;
    const totalDonors = donors.length;
    const approvedDonors = donors.filter(d => d.approved_status === 'Approved').length;
    const pendingDonors = donors.filter(d => d.approved_status === 'Pending').length;
    
    const totalRequests = requests.length;
    const pendingRequests = requests.filter(r => r.status === 'Pending').length;
    const fulfilledRequests = requests.filter(r => r.status === 'Fulfilled').length;

    // Donor groups
    const distribution = {};
    donors.forEach(d => {
      if (d.approved_status === 'Approved') {
        distribution[d.blood_group] = (distribution[d.blood_group] || 0) + 1;
      }
    });
    const donorsByBloodGroup = Object.keys(distribution).map(group => ({
      blood_group: group,
      count: distribution[group]
    }));

    return makeMockResponse({
      totalUsers,
      totalDonors,
      approvedDonors,
      pendingDonors,
      totalRequests,
      pendingRequests,
      fulfilledRequests,
      donorsByBloodGroup,
      recentRequests: requests.slice(0, 5)
    });
  }

  // 14. GET /api/admin/donors
  if (path.endsWith('/admin/donors') && method === 'GET') {
    if (!currentUser || currentUser.role !== 'admin') return makeMockResponse({ message: 'Forbidden' }, 403);
    return makeMockResponse(donors);
  }

  // 15. PUT /api/admin/donors/:id/approve
  if (path.match(/\/admin\/donors\/\d+\/approve$/) && method === 'PUT') {
    if (!currentUser || currentUser.role !== 'admin') return makeMockResponse({ message: 'Forbidden' }, 403);
    const id = parseInt(path.split('/')[4]);
    const { status } = body;
    const donor = donors.find(d => d.id === id);
    if (donor) {
      donor.approved_status = status;
      localStorage.setItem('mock_donors', JSON.stringify(donors));
    }
    return makeMockResponse({ message: 'Approval status updated' });
  }

  // 16. DELETE /api/admin/donors/:id
  if (path.match(/\/admin\/donors\/\d+$/) && method === 'DELETE') {
    if (!currentUser || currentUser.role !== 'admin') return makeMockResponse({ message: 'Forbidden' }, 403);
    const id = parseInt(path.split('/').pop());
    const donor = donors.find(d => d.id === id);
    if (donor) {
      const userIndex = users.findIndex(u => u.id === donor.user_id);
      if (userIndex !== -1) users.splice(userIndex, 1);
      
      const donorIndex = donors.findIndex(d => d.id === id);
      donors.splice(donorIndex, 1);

      localStorage.setItem('mock_users', JSON.stringify(users));
      localStorage.setItem('mock_donors', JSON.stringify(donors));
    }
    return makeMockResponse({ message: 'Account deleted' });
  }

  // 17. GET /api/admin/searches
  if (path.endsWith('/admin/searches') && method === 'GET') {
    if (!currentUser || currentUser.role !== 'admin') return makeMockResponse({ message: 'Forbidden' }, 403);
    return makeMockResponse(searches);
  }

  // 18. GET /api/admin/emails
  if (path.endsWith('/admin/emails') && method === 'GET') {
    if (!currentUser || currentUser.role !== 'admin') return makeMockResponse({ message: 'Forbidden' }, 403);
    return makeMockResponse(emails);
  }

  return makeMockResponse({ message: 'Mock API path not found' }, 404);
}
