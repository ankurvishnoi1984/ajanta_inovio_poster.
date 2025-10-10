import "./DashboardContent.css";
import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BASEURL } from "../../constant/constant";
import axios from "axios";
import CropImg from "../../utils/CropImg";
import ConfirmationPopup from "../../utils/Popup";
import Loader from "../../utils/Loader";
import toast from "react-hot-toast";

const DashboardContent = () => {
  const [doctordata, setDoctordata] = useState([]);
  const [name, setName] = useState("Dr. ");
  //const [birthdate1, setBirthdate] = useState("");
  const [hospital, setHospital] = useState("");
  const [speciality, setSpeciality] = useState("");
  const [mclcode, setMclcode] = useState("");
  const [city, setCity] = useState("");
  const [img, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [cropmodel, setCropmodel] = useState(false);
  const [img1, setImage1] = useState("");
  const [cropper, setCropper] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const navigate = useNavigate();
  const empId = sessionStorage.getItem("userId");

  const [message, setMessage] = useState("");

  const handelNameChange = (e) => {
    const name1 = e.target.value;
    setName(name1);

    const nameParts = name1.split(" ");
    console.log("name part", nameParts);

    if (nameParts.length > 1) {
      //const afterDoctor = nameParts.slice(1).join('');
      //console.log("after doc1", afterDoctor);
      if (nameParts[1].length > 12) {
        setMessage("Name not considered");
      } else {
        setMessage("");
      }
    } else {
      const afterDoctor = nameParts[0];
      // console.log("after doc2", afterDoctor);
      if (afterDoctor.length > 16) {
        setMessage("Name not considered");
      } else {
        setMessage("");
      }
    }
  };

  const getCropData = async () => {
    if (cropper) {
      const file = await fetch(cropper.getCroppedCanvas().toDataURL())
        .then((res) => res.blob())
        .then((blob) => {
          return new File([blob], "docimage.png");
        });
      if (file) {
        setImage(file);
      }
    }
    setCropmodel(false);
  };

  const setCropperFun = (cropvalue) => {
    setCropper(cropvalue);
  };

  useEffect(() => {
    getDoctor();
  }, []);

  async function getDoctor() {
    console.log("empid", empId);
    const response = await fetch(`${BASEURL}/getdoctoremp/${empId}`);
    const data = await response.json();
    setDoctordata(data);
  }

  const handelSubmit = async (e) => {
    e.preventDefault();
    // if (message) {
    //   alert(`Doctor name more than 12 char give space
    //    eg, Dr. Suryanarayan Puranto, Dr. Venkateshwar Raut`);
    //   return;
    // }
    if (!img || !name || !city) {
      toast.error("Missing required fields");
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirm = async () => {
    try {
      setShowConfirmation(false);
      setLoading(true);
      const formdata = new FormData();

      formdata.append("empId", empId);
      formdata.append("image", img);
      formdata.append("name", name);

      // formdata.append("speciality", speciality);
      // formdata.append("hospital", hospital);
      formdata.append("city", city);

      const doctorPromise = await axios.post(`${BASEURL}/add-doctor`, formdata);

      //let doctor_id = doctorPromise.data.doctorId;

      await getDoctor();
      setLoading(false);
      toast.success("Doctor created successfully");
      setLoading(false);
      //navigate(`/dashboard/poster/${doctor_id}`)
    } catch (error) {
      console.log(error);
    }
    setName("Dr. ");
    //setBirthdate("");
    setCity("");
    setImage("");
    // setHospital("");
    //setMclcode("");
    //setQualification("");
  };
  const handleCancel = () => {
    setShowConfirmation(false);
  };

  return (
    <div>
      <div
        className="content-header"
        style={{ backgroundColor: "#169d9d", color: "#fff" }}
      >
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6 mx-auto"></div>
            <div className="col-sm-12 text-right">
              <p className="text-center" style={{ fontSize: "25px" }}>
                Total Doctor : {doctordata && doctordata.length}
                <button
                  type="button"
                  id="Login1"
                  className="btn btn-primary float-right"
                  data-toggle="modal"
                  data-target="#adddoc"
                >
                  <i className="fas fa-plus mr-2"></i>{" "}
                  {/* Add plus icon here */}
                  Add Doctor
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <section className="content mt-5">
          <div className="container-fluid">
            <div className="row">
              {doctordata &&
                doctordata.map((doctor, i) => {
                  return (
                    <DoctorList
                      key={i}
                      uploadFile={""}
                      getDoctor={getDoctor}
                      doctor={doctor}
                    ></DoctorList>
                  );
                })}
            </div>
          </div>
        </section>
      )}

      <div
        className="modal fade show"
        id="adddoc"
        data-backdrop="static"
        data-keyboard="false"
        aria-labelledby="staticBackdropLabel"
        // style={{ paddingRight: "17px" }}
        aria-modal="true"
      >
        <div className="modal-dialog modal-lg" role="document">
          <div className="modal-content">
            <div className="modal-body">
              <button
                type="button"
                className="close basicedit"
                data-dismiss="modal"
                aria-label="Close"
              >
                <span aria-hidden="true">×</span>
              </button>

              <div id="container">
                <div className="contentdiv active">
                  <form id="formlogin" onSubmit={handelSubmit}>
                    <div id="Register" className="AddDocMain text-cente">
                      <h3>Add Doctors Details</h3>
                      <div className="docphoto">
                        <div className=" text-center">
                          <img
                            src={
                              img
                                ? URL.createObjectURL(img)
                                : "/images/userimg.png"
                            }
                            alt="doctor image"
                            className="avatar1"
                          />
                          <label htmlFor="upload-input">
                            <div className="icon-container">
                              <i className="fas fa-pen"></i>
                            </div>
                          </label>
                          <input
                            id="upload-input"
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              setCropmodel(true);
                              setImage1(URL.createObjectURL(e.target.files[0]));
                            }}
                          />
                          <p>Doctor Photo</p>
                        </div>
                      </div>
                      <div className="docform">
                        <div className="row mt-2">
                          <div className="col-sm-6 mx-auto">
                            <div className="form-group input-with-icon">
                              <label>Dr Name*</label>
                              <div className="input-container">
                                <i className="fas fa-user  icon"></i>{" "}
                                {/* Add your icon here */}
                                <input
                                  type="text"
                                  className="form-control"
                                  maxLength={28}
                                  value={name}
                                  onChange={(e) => {
                                    setName(e.target.value);
                                  }}
                                />
                              </div>
                            </div>
                            {/* {message && (
                              <p style={{ color: "#ca1111" }}>{message}</p>
                            )} */}
                          </div>
                           <div className="col-sm-6 mx-auto">
                            <div className="form-group input-with-icon">
                              <label>City*</label>
                              <div className="input-container">
                                <i className="fas fa-city icon"></i>{" "}
                              
                                <input
                                  className="form-control"
                                  type="text"
                                  name="city"
                                  maxLength={28}
                                  value={city}
                                  onChange={(e) => {
                                    setCity(e.target.value);
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                          {/* <div className="col-sm-6 mx-auto">
                            <div className="form-group input-with-icon">
                              <label>Speciality*</label>
                              <div className="input-container">
                                <i className="fas fa-briefcase-medical icon"></i>{" "}
                           
                                <input
                                  type="text"
                                  className="form-control"
                                  id="speciality"
                                  maxLength={30}
                                  value={speciality}
                                  onChange={(e) => {
                                    setSpeciality(e.target.value);
                                  }}
                                />
                              </div>
                            </div>
                          </div> */}
                          {/* <div className="col-sm-6 mx-auto">
                            <div className="form-group input-with-icon">
                              <label>Hospital*</label>
                              <div className="input-container">
                                <i className="fas fa-hospital icon"></i>{" "}
                           
                                <input
                                  type="text"
                                  className="form-control"
                                  id="hospital"
                                  maxLength={30}
                                  value={hospital}
                                  onChange={(e) => {
                                    setHospital(e.target.value);
                                  }}
                                />
                              </div>
                            </div>
                          </div> */}
                        </div>
                        {/* <div className="row mt-2">
                          <div className="col-sm-6 mx-auto">
                            <div className="form-group input-with-icon">
                              <label>Clinic Address*</label>
                              <div className="input-container">
                                <i className="fas fa-city icon"></i>{" "}
                              
                                <input
                                  className="form-control"
                                  type="text"
                                  name="city"
                                  maxLength={80}
                                  value={city}
                                  onChange={(e) => {
                                    setCity(e.target.value);
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div> */}
                        <div className="text-center mt-3">
                          <input
                            type="submit"
                            value="Submit"
                            id="Login1"
                            className="docbtn btn btn-primary"
                          />
                          <span className="error regspan"></span>
                          <div
                            style={{
                              fontSize: "13px",
                              color: "#ca1111",
                              textAlign: "left",
                              fontWeight: "700",
                            }}
                          >
                            * Some fields are mandatory to fill.
                            <br />* Image size should be less than 5 MB
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>

                  {cropmodel && (
                    <CropImg
                      img1={img1}
                      setCropperFun={setCropperFun}
                      getCropData={getCropData}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {showConfirmation && (
          <ConfirmationPopup
            message="Are you sure you want to Add Doctor?"
            onConfirm={handleConfirm}
            onCancel={handleCancel}
          />
        )}
      </div>
    </div>
  );
};

export default DashboardContent;

function DoctorList({ doctor, getDoctor }) {
  const [img, setImage] = useState(null);
  const [name, setName] = useState(doctor.name);
  const [city, setCity] = useState(doctor.city);
  //const [birthdate1, setBirthdate] = useState(formattedDateStr1);
  //const [qualification, setQualification] = useState(doctor.qualification);
  // const [speciality, setSpeciality] = useState(doctor.speciliaty);
  // const [hospital, setHospital] = useState(doctor.hospital);
  //const [mclcode, setMclcode] = useState(doctor.mclcode);
  const [cropmodel, setCropmodel] = useState(false);
  const [img1, setImage1] = useState("");
  const [cropper, setCropper] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading1, setLoading1] = useState(false);
  const [delId, setDelId] = useState("");
  const [delConfirmation, setDelConfirmation] = useState(false);

  const getCropData = async () => {
    if (cropper) {
      const file = await fetch(cropper.getCroppedCanvas().toDataURL())
        .then((res) => res.blob())
        .then((blob) => {
          return new File([blob], "docimage.png");
        });
      if (file) {
        setImage(file);
      }
    }
    setCropmodel(false);
  };

  const setCropperFun = (cropvalue) => {
    setCropper(cropvalue);
  };

  const handelEditSubmit = async (e) => {
    e.preventDefault();
    setShowConfirmation(true);
  };

  const handelDelete = async (id) => {
    setDelId(id);
    setDelConfirmation(true);
  };

  // const handelDelete = async (id) => {
  //   try {
  //     await axios.post(`${BASEURL}/delete`,{id});
  //     await getDoctor();
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const handleConfirmDel = async () => {
    const id = delId;
    try {
      await axios.post(`${BASEURL}/delete`, { id });
      await getDoctor();
    } catch (error) {
      console.log(error);
    } finally {
      setDelConfirmation(false);
    }
  };

  const handleConfirm = async (id) => {
    setShowConfirmation(false);
    setLoading1(true);
    try {
      const formdata = new FormData();

      formdata.append("image", img);
      formdata.append("name", name);
      //formdata.append("birthdate", formattedDateStr);
      // formdata.append("speciality", speciality);
      // formdata.append("hospital", hospital);
      formdata.append("city", city);
      formdata.append("pimage", doctor?.imgurl);

      const doctorPromise = await axios.patch(
        `${BASEURL}/update/${id}`,
        formdata
      );
      await getDoctor();
      toast.success("Doctor Update successfully");
    } catch (error) {
      console.log(error);
    } finally {
      // Hide the loader when the operation is complete
      setLoading1(false);
    }
  };
  const handleCancel = () => {
    // Hide the confirmation popup
    setShowConfirmation(false);
    // Handle cancellation as needed...
  };

  const handleCancelDel = () => {
    // Hide the confirmation popup
    setDelConfirmation(false);
    // Handle cancellation as needed...
  };

  const modalId = `infodoc-${doctor.id}`;
  const editId = `editdoc-${doctor.id}`;

  return (
    <div className="col-md-2 p-1">
      {loading1 ? (
        <Loader />
      ) : (
        <div className="card doc_card">
          <div style={{ position: "relative" }}>
            <div className="img__wrap text-center">
              <img
                id=""
                src={`${BASEURL}/uploads/${doctor.imgurl}`}
                width="199"
                height="177"
                className="img__img"
              />

              <div id="outer" className="img__description">
                <div className="inner">
                  <Link to={`poster/${doctor.id}`} title="View">
                    <i className="nav-icon fas fa-image"></i>
                  </Link>
                </div>

                <div className="inner">
                  <a
                    title="Info"
                    data-toggle="modal"
                    data-target={`#${modalId}`}
                  >
                    <i className="nav-icon fas fa-info"></i>
                  </a>
                </div>

                <div className="inner">
                  <a
                    href=""
                    title="Edit"
                    data-toggle="modal"
                    data-target={`#${editId}`}
                  >
                    <i className="nav-icon fas fa-edit"></i>
                  </a>
                </div>

                <div className="inner" onClick={() => handelDelete(doctor.id)}>
                  <a title="Delete">
                    <i className="nav-icon fas fa-trash"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="card-body ">
            <h5
              className="card-title text-center"
              style={{ fontSize: "1.0rem" }}
            >
              <b>{doctor.name}</b>
            </h5>
          </div>
        </div>
      )}

      {delConfirmation && (
        <ConfirmationPopup
          message="Are you sure you want to Delete Doctor?"
          onConfirm={() => handleConfirmDel()}
          onCancel={handleCancelDel}
        />
      )}

      <div
        className="modal fade show"
        id={modalId}
        // data-backdrop="static"
        //data-keyboard="false"
        // style={{ paddingRight: "17px" }}
        //aria-labelledby={`${modalId}-label`}
        // aria-modal="true"
      >
        <div className="modal-dialog modal-lg" role="document">
          <div className="modal-content">
            <div className="modal-body">
              <button
                type="button"
                className="close basicedit"
                data-dismiss="modal"
                aria-label="Close"
              >
                <span aria-hidden="true">×</span>
              </button>

              <div id="Register1" className="AddDocMain text-center">
                <h3> Doctors Details</h3>
                <div className="docphoto">
                  <img
                    // src="dist/img/avatar04.png"
                    src={`${BASEURL}/uploads/${doctor.imgurl}`}
                    alt="doctor-photo"
                    //className="img-circle img-fluid"
                    className="avatar1"
                  />

                  <p>Doctor Photo</p>
                </div>
                <div className="docform">
                  <div className="row mt-2">
                    <div className="col-sm-6 mx-auto">
                      <div className="form-group input-with-icon">
                        <label>Dr Name*</label>
                        <div className="input-container">
                          <i className="fas fa-user icon"></i>{" "}
                          {/* Add your icon here */}
                          <input
                            type="text"
                            className="form-control"
                            id="Name1"
                            maxLength="50"
                            placeholder=" "
                            value={doctor.name}
                            disabled
                          />
                        </div>
                      </div>
                    </div>
                    {/* <div className="col-sm-6 mx-auto">
                      <div className="form-group input-with-icon">
                        <label>Speciality</label>
                        <div className="input-container">
                          <i className="fas fa-briefcase-medical icon"></i>{" "}
                         
                          <input
                            type="text"
                            id={`Speciality-${doctor.id}`}
                            className="form-control"
                            placeholder=" "
                            value={doctor.speciliaty}
                            disabled
                          />
                        </div>
                      </div>
                    </div> */}
                     <div className="col-sm-6 mx-auto">
                      <div className="form-group input-with-icon">
                        <label>City</label>
                        <div className="input-container">
                          <i className="fas fa-city icon"></i>{" "}
                          <input
                            type="text"
                            className="form-control"
                            id={`city-${doctor.id}`}
                            value={doctor.city}
                            disabled
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="row mt-2">
                   
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="modal fade show"
        id={editId}
        // style={{ paddingRight: "17px" }}
      >
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-body">
              <button
                type="button"
                className="close basicedit"
                data-dismiss="modal"
                aria-label="Close"
              >
                <span aria-hidden="true">×</span>
              </button>
              <form onSubmit={(e) => handelEditSubmit(e)}>
                <div className="AddDocMain text-center">
                  <h3>Edit Doctors Details</h3>
                  <div className="docphoto">
                    <div className=" text-center">
                      <img
                        src={
                          img
                            ? URL.createObjectURL(img)
                            : `${BASEURL}/uploads/${doctor.imgurl}`
                        }
                        alt="doctor image"
                        className="avatar1"
                      />

                      {/* <label htmlFor="upload-input1">
                                          <div className="icon-container">
                                            <i className="fas fa-pen"></i>
                                          </div>
                                        </label> */}
                      <input
                        // id="upload-input1"
                        style={{ display: "block" }}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          setCropmodel(true);
                          setImage1(URL.createObjectURL(e.target.files[0]));
                        }}
                      />
                      <p>Doctor Photo</p>
                    </div>
                  </div>
                  <div className="docform">
                    <div className="row mt-2">
                      <div className="col-sm-6 mx-auto">
                        <div className="form-group input-with-icon">
                          <label>Dr Name*</label>
                          <div className="input-container">
                            <i className="fas fa-user icon"></i>{" "}
                            {/* Add your icon here */}
                            <input
                              type="text"
                              className="form-control"
                              value={name}
                              maxLength={28}
                              onChange={(e) => {
                                setName(e.target.value);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                       <div className="col-sm-6 mx-auto">
                        <div className="form-group input-with-icon">
                          <label>City*</label>
                          <div className="input-container">
                            <i className="fas fa-city icon"></i>{" "}
                            {/* Add your icon here */}
                            <input
                              type="text"
                              className="form-control"
                              id="city"
                              maxLength={28}
                              value={city}
                              onChange={(e) => {
                                setCity(e.target.value);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  
                   
                    <div className="text-center mt-3">
                      <input
                        type="submit"
                        value="Submit"
                        className="docbtn btn btn-primary"
                      />
                      <span className="error regspan"></span>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "#ca1111",
                          textAlign: "left",
                          fontWeight: "700",
                        }}
                      >
                        * Some fields are mandatory to fill.
                        <br />* Image size should be less than 5 MB
                      </div>
                    </div>
                  </div>
                </div>
              </form>
              {cropmodel && (
                <CropImg
                  img1={img1}
                  setCropperFun={setCropperFun}
                  getCropData={getCropData}
                />
              )}
            </div>
            {showConfirmation && (
              <ConfirmationPopup
                message="Are you sure you want to Edit Doctor?"
                onConfirm={() => handleConfirm(doctor.id)}
                onCancel={handleCancel}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
