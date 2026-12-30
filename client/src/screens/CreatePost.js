
import React, { useState, useEffect, useRef } from "react";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Axios from "axios";
import { config as axiosConfig, CREATE_POST_URL } from "../config/constants";
import Navbar from "../components/Navbar";

// Material-UI
import Stepper from "@material-ui/core/Stepper";
import Step from "@material-ui/core/Step";
import StepLabel from "@material-ui/core/StepLabel";
import StepContent from "@material-ui/core/StepContent";
import Button from "@material-ui/core/Button";
import Paper from "@material-ui/core/Paper";
import Typography from "@material-ui/core/Typography";
import TextField from "@material-ui/core/TextField";
import CircularProgress from "@material-ui/core/CircularProgress";
import Fade from "@material-ui/core/Fade";
import Alert from "@material-ui/lab/Alert";

// FilePond
import { FilePond, registerPlugin } from "react-filepond";
import "filepond/dist/filepond.min.css";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.min.css";
import FilePondPluginFileEncode from "filepond-plugin-file-encode";
import FilePondPluginImageResize from "filepond-plugin-image-resize";
import FilePondPluginImageTransform from "filepond-plugin-image-transform";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";

registerPlugin(
    FilePondPluginImagePreview,
    FilePondPluginFileEncode,
    FilePondPluginImageResize,
    FilePondPluginImageTransform,
    FilePondPluginFileValidateType
);

const useStyles = makeStyles((theme) => ({
    root: {
        width: "70%",
        margin: "40px auto",
    },
    filesContainer: {
        maxWidth: "500px",
        margin: "auto",
    },
    button: {
        marginTop: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    actionsContainer: {
        width: "30%",
        margin: "auto",
        marginBottom: theme.spacing(2),
    },
    resetContainer: {
        padding: "6px 24px",
    },
    TextField: {
        margin: "10px 0px",
    },
    finishStyle: {
        width: "fit-content",
        margin: "auto",
    },
}));

const getSteps = () => {
    return ["Select your image", "Tag a Friend", "Submit the post"];
};

const CreatePoste = () => {
    const classes = useStyles();
    const history = useHistory();

    const [files, setFiles] = useState([]);
    const [caption, setCaption] = useState("");
    const [activeStep, setActiveStep] = useState(0);
    const [query, setQuery] = useState("idle");
    const [uploadError, setUploadError] = useState("");

    const steps = getSteps();
    const timerRef = useRef();

    const config = axiosConfig(localStorage.getItem("jwt"));

    useEffect(() => {
        return () => {
            clearTimeout(timerRef.current);
        };
    }, []);

    const handlePostData = async () => {
        if (files.length === 0) {
            alert("Please select an image.");
            return;
        }

        try {
            const photoEncode = files[0].getFileEncodeBase64String();
            const photoType = files[0].fileType;

            if (!photoEncode || !photoType) {
                alert("Unable to read the selected image.");
                return;
            }

            setQuery("progress");
            setUploadError("");

            const rep = await Axios.post(
                CREATE_POST_URL,
                {
                    title: caption,
                    body: caption,
                    photoEncode,
                    photoType,
                },
                config
            );

            console.log("POST RESPONSE:", rep.data);

            if (rep.data.message) {
                setQuery("success");
            } else {
                setQuery("error");
                setUploadError(
                    rep.data.error || "Post creation failed."
                );
            }
        } catch (err) {
            console.log(
                "UPLOAD ERROR:",
                err.response?.data || err.message
            );

            setQuery("error");
            setUploadError(
                err.response?.data?.error ||
                err.message ||
                "Post upload failed."
            );
        }
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <div className={classes.filesContainer}>
                        <FilePond
                            labelIdle='Drag & Drop your picture or <span class="filepond--label-action">Browse</span>'
                            files={files}
                            allowMultiple={false}
                            onupdatefiles={setFiles}
                            imageResizeTargetWidth={450}
                            imageResizeTargetHeight={450}
                            acceptedFileTypes={[
                                "image/jpeg",
                                "image/png",
                                "image/gif",
                            ]}
                            required
                        />

                        <TextField
                            className={classes.TextField}
                            label="Caption"
                            type="text"
                            variant="outlined"
                            fullWidth
                            multiline
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                        />
                    </div>
                );

            case 1:
                return "This functionality isn't available for the moment.";

            case 2:
                return "Your post is ready to submit.";

            default:
                return "Unknown step";
        }
    };

    const handleNext = () => {
        setActiveStep((prevStep) => prevStep + 1);
    };

    const handleBack = () => {
        setActiveStep((prevStep) => prevStep - 1);
    };

    const handleSubmit = () => {
        setActiveStep(steps.length);
        handlePostData();
    };

    return (
        <>
            <Navbar />

            <div className={classes.root}>
                <Stepper
                    component={Paper}
                    elevation={3}
                    activeStep={activeStep}
                    orientation="vertical"
                >
                    {steps.map((label, index) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>

                            <StepContent>
                                <Typography>
                                    {getStepContent(index)}
                                </Typography>

                                <div className={classes.actionsContainer}>
                                    <div>
                                        <Button
                                            disabled={
                                                activeStep === 0 ||
                                                query === "progress"
                                            }
                                            onClick={handleBack}
                                            className={classes.button}
                                        >
                                            Back
                                        </Button>

                                        <Button
                                            disabled={
                                                (index === 0 &&
                                                    (files.length === 0 ||
                                                        caption.trim() === "")) ||
                                                query === "progress"
                                            }
                                            variant="contained"
                                            color="primary"
                                            onClick={
                                                activeStep === steps.length - 1
                                                    ? handleSubmit
                                                    : handleNext
                                            }
                                            className={classes.button}
                                        >
                                            {activeStep === steps.length - 1
                                                ? "Submit"
                                                : "Next"}
                                        </Button>
                                    </div>
                                </div>
                            </StepContent>
                        </Step>
                    ))}

                    {activeStep === steps.length && (
                        <Paper
                            square
                            elevation={0}
                            className={classes.resetContainer}
                        >
                            <div className={classes.finishStyle}>
                                {query === "success" && (
                                    <Alert severity="success">
                                        Your post has been successfully submitted!
                                    </Alert>
                                )}

                                {query === "error" && (
                                    <Alert severity="error">
                                        {uploadError}
                                    </Alert>
                                )}

                                {query === "progress" && (
                                    <Fade in={true}>
                                        <CircularProgress />
                                    </Fade>
                                )}

                                {query === "success" && (
                                    <Button
                                        color="primary"
                                        onClick={() => history.push("/")}
                                    >
                                        View Posts
                                    </Button>
                                )}
                            </div>
                        </Paper>
                    )}
                </Stepper>
            </div>
        </>
    );
};

export default CreatePoste;
