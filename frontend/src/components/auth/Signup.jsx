import React, { useEffect, useState } from "react";
import Navbar from "../shared/Navbar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "../ui/button";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { setLoading } from "../../redux/authSlice";
import { Loader2 } from "lucide-react";

const Signup = () => {
  const { loading, user } = useSelector((store) => store.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [input, setInput] = useState({
    fullname: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "",
    student_id: "",
    recruiter_id: "",
    file: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setServerError("");
  };

  const changeFileHandler = (e) => {
    setInput({ ...input, file: e.target.files?.[0] });
  };

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-={}[\]|\\;:'",.<>/?]).{8,}$/;

    if (!input.fullname.trim()) newErrors.fullname = "Full name is required";
    if (!input.email.trim()) newErrors.email = "Email is required";
    else if (!emailRegex.test(input.email)) newErrors.email = "Email is invalid";

    if (!input.phoneNumber.trim()) newErrors.phoneNumber = "Phone number is required";
    else if (!phoneRegex.test(input.phoneNumber)) newErrors.phoneNumber = "Phone must be 10 digits";

    if (!input.password.trim()) {
      newErrors.password = "Password is required";
    } else if (!passwordRegex.test(input.password)) {
      newErrors.password =
        "Password must be at least 8 characters, include 1 uppercase, 1 lowercase, 1 number, and 1 special character.";
    }

    if (!input.role) newErrors.role = "Please select a role";

    if (input.role === "student" && !input.student_id.trim())
      newErrors.student_id = "Student ID is required";
    if (input.role === "recruiter" && !input.recruiter_id.trim())
      newErrors.recruiter_id = "Recruiter ID is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    Object.entries(input).forEach(([key, value]) => {
      if (key === "file" && value) {
        formData.append("file", value);
      } else if (!["student_id", "recruiter_id", "file"].includes(key)) {
        formData.append(key, value);
      }
    });

    try {
      dispatch(setLoading(true));
      const response = await fetch("http://localhost:8000/api/v1/user/register", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message || "Signup successful!");
        navigate("/login");
      } else {
        const errorMsg = data.message || data.error || "Signup failed";
        setServerError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (error) {
      toast.error("Network error during signup");
      setServerError("Something went wrong. Please try again.");
      console.error(error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    if (user) navigate("/");
  }, [user]);

  const getBackgroundColor = () => {
    if (input.role === "student") return "bg-sky-100";
    if (input.role === "recruiter") return "bg-green-100";
    return "bg-gray-100";
  };

  return (
    <div>
      <Navbar />
      <div className={`min-h-[80vh] flex items-center justify-center px-4 ${getBackgroundColor()}`}>
        <form
          onSubmit={submitHandler}
          className="w-full sm:w-[400px] bg-white p-6 rounded-lg shadow-lg"
        >
          <h1 className="font-bold text-2xl mb-5 text-center">Sign Up</h1>

          {/* Role Selector */}
          <div className="my-4">
            <Label className="block mb-1">Role</Label>
            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Input
                  id="student"
                  type="radio"
                  name="role"
                  value="student"
                  checked={input.role === "student"}
                  onChange={changeEventHandler}
                />
                <Label htmlFor="student">Student</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Input
                  id="recruiter"
                  type="radio"
                  name="role"
                  value="recruiter"
                  checked={input.role === "recruiter"}
                  onChange={changeEventHandler}
                />
                <Label htmlFor="recruiter">Recruiter</Label>
              </div>
            </div>
            {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role}</p>}
          </div>

          {input.role === "student" && (
            <div className="my-2">
              <Label htmlFor="student_id">Student ID</Label>
              <Input
                id="student_id"
                type="text"
                name="student_id"
                placeholder="Enter your student ID"
                value={input.student_id}
                onChange={changeEventHandler}
              />
              {errors.student_id && <p className="text-red-500 text-sm">{errors.student_id}</p>}
            </div>
          )}

          {input.role === "recruiter" && (
            <div className="my-2">
              <Label htmlFor="recruiter_id">Recruiter ID</Label>
              <Input
                id="recruiter_id"
                type="text"
                name="recruiter_id"
                placeholder="Enter your recruiter ID"
                value={input.recruiter_id}
                onChange={changeEventHandler}
              />
              {errors.recruiter_id && <p className="text-red-500 text-sm">{errors.recruiter_id}</p>}
            </div>
          )}

          <div className="my-2">
            <Label htmlFor="fullname">Full Name</Label>
            <Input
              id="fullname"
              type="text"
              name="fullname"
              placeholder="Enter your name"
              value={input.fullname}
              onChange={changeEventHandler}
            />
            {errors.fullname && <p className="text-red-500 text-sm">{errors.fullname}</p>}
          </div>

          <div className="my-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              name="email"
              placeholder="xyz@gmail.com"
              value={input.email}
              onChange={changeEventHandler}
            />
            {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
          </div>

          <div className="my-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              type="text"
              name="phoneNumber"
              placeholder="8080808080"
              value={input.phoneNumber}
              onChange={changeEventHandler}
            />
            {errors.phoneNumber && <p className="text-red-500 text-sm">{errors.phoneNumber}</p>}
          </div>

          <div className="my-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              name="password"
              placeholder="*****"
              value={input.password}
              onChange={changeEventHandler}
            />
            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
          </div>

          <div className="my-4">
            <Label htmlFor="file">Profile Picture</Label>
            <Input
              id="file"
              accept="image/*"
              type="file"
              onChange={changeFileHandler}
              className="cursor-pointer mt-1"
            />
          </div>

          {serverError && <p className="text-red-600 text-sm text-center">{serverError}</p>}

          {loading ? (
            <Button className="w-full my-4" disabled>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
            </Button>
          ) : (
            <Button type="submit" className="w-full my-4">
              Signup
            </Button>
          )}

          <span className="text-sm block text-center">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-600 hover:underline">
              Login
            </Link>
          </span>
        </form>
      </div>
    </div>
  );
};

export default Signup;
