import axios from "axios";

const dispatcherApi = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
    "x-role": "Dispatcher"
  }
});

export default dispatcherApi;
