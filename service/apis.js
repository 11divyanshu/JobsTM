import axios from 'axios';
const baseURL = 'https://jobstm.braktt.com/api/';

export const registerAccount = (data) => {
    return axios.post(`${baseURL}users/createData`, data)
}

export const fetchAccount = (data) => {
    return axios.post(`${baseURL}users/getPartialData`,data)
}
// post jobs
export const postJob = (data)=>{
   return axios.post(`${baseURL}jobs/createData`,data)
}

// get my posted job 
export const getAllJobs = (data)=>{
   return axios.post(`${baseURL}jobs/getPartialData`, data)
}
export const updateJob = (data)=>{
   return axios.post(`${baseURL}jobs/updateData`, data)
}

//fetch all jobs
export const getAll = ()=>{
   return axios.get(`${baseURL}jobs/getAllData`)
}

//get active jobs

export const getActiveJobs = (data)=>{
   return axios.post(`${baseURL}jobs/getPartialData`, data)
}

export const applyJob = (data_id, data)=>{
   return axios.post(`${baseURL}jobs/updateSpecificData/${data_id}`, data)
}
export const getJobById = (id)=>{
   return axios.get(`${baseURL}jobs/getSpecificData/${data_id}`)
}
export const getApplicantById = (id)=>{
   return axios.post(`${baseURL}users/getSpecificPartialData/${id}`, {
      "fields": [
  "id",
  "email",
  "firstname",
  "lastname",
  "avatar",
  "mobile",
  "usertype",
  "uid",
  "status",
  "token",
  "resettoken",
  "created_at",
  "updated_at",
  "dob",
  "gender",
  "degree",
  "college",
  "duration",
  "semester",
  "cgpa",
  "skills",
  "address",
  "contact",
  "about"
]

   })
}

export const updateProfile = (data)=>{
   return axios.post(`${baseURL}users/updateData`, data)
}
export const postCourse = (data)=>{
   return axios.post(`${baseURL}courses/createData`, data)
}

// get my posted COURSES 
export const getMyPostedCourse = (data)=>{
   return axios.post(`${baseURL}courses/getPartialData`, data)}

//update Course
export const updateCourse = (data)=>{
   return axios.post(`${baseURL}courses/updateData`, data)
}

// create reward

export const createReward = (data) => {
  return axios.post(`${baseURL}rewards/createData`, data);
}; 
// get my posted Rewards 
export const getMyPostedReward = (data)=>{
   return axios.post(`${baseURL}rewards/getPartialData`, data)}

   //delete course
  export const deleteCourse = (data) => {
  return axios.post(`${baseURL}courses/updateData`, data);
};

// delete reward 
export const deleteReward = (data) => {
  return axios.post(`${baseURL}rewards/updateData`, data);
};

// delete job 

export const deleteJob = (data) => {
  return axios.post(`${baseURL}jobs/updateData`, data);
};
// all courses
export const getAllCourses = (data) => {
  return axios.post(`${baseURL}courses/getPartialData`, data);
};
// get all rewards
export const getAllRewards = (data) => {
  return axios.post(`${baseURL}rewards/getPartialData`, data);
};

 
 export const getUsersByIds = (data) => {
  return axios.post(`${baseURL}users/getPartialData`, data);
};