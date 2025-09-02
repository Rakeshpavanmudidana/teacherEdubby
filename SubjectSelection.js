        import { updateCustomSelect, setupCustomSelect } from "./div.js";
        import { getBranchNames, getSubjectNames, addSubjects, checkIfSubjectExists } from "./script.js";



        



        let loader = document.getElementById("loadingPopup");
        let mainDiv = document.getElementById("mainDiv");  
        let onCancleButtonClick = document.getElementById("tocancleOptions");
        const branchSelect = document.getElementById("branchSelect");
        const subjectSelect = document.getElementById("subjectSelect");
        const confirmBranchButton = document.getElementById("confirmBranchButton");
        const syllabusButton = document.getElementById("generateSyllabus");

        if ( await checkIfSubjectExists("College/" + collegeName + "/Teachers/" + teacherName + "/Subjects")) {
            window.location.href = "main.html";
        }

        async function fetchBranches(college) {
            try {
                allBranches = await getBranchNames(college);
                console.log(allBranches);
                loader.style.display = "none";
                mainDiv.style.display = "block";
                document.getElementById("dropdownContainer2").style.display = "block";
                const filteredBranch = allBranches.filter(branch => !selectedBranches.has(branch));
                updateCustomSelect(branchSelect, filteredBranch, "Select a Branch");
            } catch (error) {
                console.error("Error fetching branches:", error);
            }
        }

        async function fetchSubjects(branch, college) {
            try {
                allSubjects = await getSubjectNames(branch, college);
                
                updateCustomSelect(subjectSelect, allSubjects, "Select a Subject");
            } catch (error) {
                console.error("Error fetching subjects:", error);
            }
        }


        fetchBranches(collegeName);
        setupCustomSelect(branchSelect);
        setupCustomSelect(subjectSelect);

        confirmBranchButton.addEventListener("click", function() {
            const branch = branchSelect.querySelector(".select-input").value;
            const subject = subjectSelect.querySelector(".select-input").value;

            if (branch && branch !== "Select a Branch" && subject && subject !== "Select a Subject") {
                BranchSubjectPair[branch] = subject;
                selectedBranches.add(branch);
                selectedSubjects.add(subject);
                console.log("Branch-Subject Pair:", BranchSubjectPair);

                branchSelect.querySelector(".select-input").value = "";
                branchSelect.querySelector(".select-items").innerHTML = "";
                subjectSelect.querySelector(".select-input").value = "";
                subjectSelect.querySelector(".select-items").innerHTML = "";
                confirmBranchButton.style.display = "none";
                
                fetchBranches(collegeName);
            } else {
                alert("Please select both a branch and a subject.");
            }
        });

        syllabusButton.addEventListener("click", function() {
            if (Object.keys(BranchSubjectPair).length === 0) {
                alert("Please select at least one branch-subject pair.");
                return;
            }
            console.log("Saving to Firebase:", BranchSubjectPair);
            addSubjects(BranchSubjectPair, collegeName, teacherName);
            window.location.href = "main.html";
        });


        onCancleButtonClick.addEventListener("click", function(){
            selectedBranches = new Set();
            selectedSubjects = new Set();
            updateCustomSelect(branchSelect, allBranches, "Select a Branch");
            alert("all cleared");

        })





        export {fetchSubjects};