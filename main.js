import { getDataFromFirebase, searchDayInTimeTable, getSyllbus, addRemainingSyllabus, addCompleteSyllabus } from "./script.js";
        let cookieuserName = "username";
        let cookicollegeName = "collegename"
        const teacherName = document.cookie.split('; ').find(row => row.startsWith(cookieuserName + '='))?.split('=')[1] || null;
        const collegeName = document.cookie.split('; ').find(row => row.startsWith(cookicollegeName + '='))?.split('=')[1] || null;
        let selectedLessons = new Set();
        let selectedTopics = new Set();
        let lessonTopicMap = new Map();
        let SelectedLessonTopicMap = new Map(); 
        let Branches =  {};
        let branchVisibility = {};
        let classCompleted = false;
        let statingTime = 7;
        let SelectedBranch = "";
        let SelectedSubject = "";
        const extraClassButton = document.getElementById("extraclassbutton");
        const LessonSelect = document.getElementById("LessonSelect");
        const TopicSelect = document.getElementById("TopicSelect");
        const BranchSelect = document.getElementById("BranchSelect");
        const confirmBranchButton = document.getElementById("confirmBranchButton");
        const syllabusButton = document.getElementById("generateSyllabus");
        const popup = document.getElementById("popup");
        const overlay = document.getElementById("overlay");
        const loadingPopup = document.getElementById("loadingPopup");
        const logoutButton = document.getElementById("logoutButton");
        const extraclass = document.getElementById("extraClass");
        let tocancleOptions = document.getElementById("tocancleOptions");
        const lessonInput = document.getElementById("lesson");
        const branchInput = document.getElementById("branch");
        let innerDivBranch = "";
        let innerDivSubject = "";
        let innerDivInstence = "";
        console.log(teacherName, collegeName);
        function getDay() {
            const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            const today = new Date();
            return days[today.getDay()];
        }

        function getHour() {
            const now = new Date();
            let hours = now.getHours();
            console.log(hours);
            return hours % 12;
        }

        function setCookie(name, value, hours) {
            const expires = new Date();
            console.log(hours);
            expires.setTime(expires.getTime() + hours * 60 * 60 * 1000); // Hours to milliseconds
            document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))};expires=${expires.toUTCString()};path=/`;
        }

        function getCookie(name) {
            if (document.cookie.includes(name + "="))
            {
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return JSON.parse(decodeURIComponent(parts.pop().split(';').shift()));

            }
            
            return null;
        }

        function getFullDate() {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, "0");
        const month = String(today.getMonth() + 1).padStart(2, "0"); 
        const year = today.getFullYear();
        return `${day}-${month}-${year}`;
    }

        popup.addEventListener("click", (e) => {
            if (e.target === popup) {
                popup.style.display = "none";
                overlay.style.display = "none";
            }
        });

        function updateCustomSelect(selectElement, items, placeholder) {
            const selectItems = selectElement.querySelector(".select-items");
            const selectInput = selectElement.querySelector(".select-input");

            selectItems.innerHTML = "";
            selectInput.placeholder = placeholder;
            selectInput.value = "";

            items.forEach(item => {
                const div = document.createElement("div");
                div.textContent = item;
                div.addEventListener("click", function() {
                    selectInput.value = item;
                    selectItems.classList.remove("show");
                    selectInput.classList.remove("active");

                    if (selectElement === LessonSelect) {
                        const topics = lessonTopicMap.get(item).split(",");
                        updateCustomSelect(TopicSelect, topics, "Select Topics");
                    } else if (selectElement === TopicSelect) {
                        confirmBranchButton.style.display = "block";
                    }
                    else if ( selectElement === BranchSelect) {
                        SelectedBranch = item;
                        SelectedSubject = Branches[SelectedBranch];
                        showInputs(SelectedBranch, SelectedSubject, null);
                        // updateCustomSelectItems(SubjectSelect, Branches[SelectedBranch], "Select Subject");

                    }
                });
                selectItems.appendChild(div);
            });

            selectInput.addEventListener("input", function(e) {
                const filter = e.target.value.toLowerCase();
                const allItems = (selectElement === LessonSelect ? Array.from(lessonTopicMap.keys()) : lessonTopicMap.get(LessonSelect.querySelector(".select-input").value)?.split(",") || []);
                const filteredItems = allItems.filter(item => item.toLowerCase().includes(filter));
                updateCustomSelectItems(selectItems, filteredItems, selectElement);
            });
        }

        function updateCustomSelectItems(selectItems, items, selectElement) {
            selectItems.innerHTML = "";
            items.forEach(item => {
                const div = document.createElement("div");
                div.textContent = item;
                div.addEventListener("click", function() {
                    const selectInput = selectElement.querySelector(".select-input");
                    selectInput.value = item;
                    selectItems.classList.remove("show");
                    selectInput.classList.remove("active");
                    console.log(Branches[SelectedBranch]);

                    if (selectElement === LessonSelect) {
                        const topics = lessonTopicMap.get(item).split(",");
                        updateCustomSelect(TopicSelect, topics, "Select Topics");
                    } else if (selectElement === TopicSelect) {
                        confirmBranchButton.style.display = "block";
                    }
                    else if ( selectElement === BranchSelect) {
                        SelectedBranch = item;
                        SelectedSubject = Branches[SelectedBranch];
                        showInputs(SelectedBranch, SelectedSubject, null);
                    }
                    
                });
                selectItems.appendChild(div);
            });
        }

        function setupCustomSelect(selectElement) {
            const selectSelected = selectElement.querySelector(".select-selected");
            const selectItems = selectElement.querySelector(".select-items");
            const selectInput = selectElement.querySelector(".select-input");

            selectSelected.addEventListener("click", function(e) {
                e.stopPropagation();
                document.querySelectorAll(".select-items").forEach(item => {
                    if (item !== selectItems) {
                        item.classList.remove("show");
                    }
                });
                document.querySelectorAll(".select-selected").forEach(item => {
                    if (item !== selectSelected) {
                        item.classList.remove("active");
                    }
                });
                selectItems.classList.toggle("show");
                selectSelected.classList.toggle("active");
                selectInput.focus();
            });

        }

        function createList(lessonNames)
        {
            lessonNames.forEach(function(name){
                SelectedLessonTopicMap.set(name, []);
            })

        }

        async function fetchSubjects() {
            loadingPopup.style.display = "block";
            Branches = await getDataFromFirebase("College/" + collegeName + "/Teachers/" + teacherName + "/Subjects");
            const today = getDay();

            branchVisibility = getCookie("branchVisibility");
            if (!branchVisibility) {
                // If no cookie exists, initialize all branches as visible (false means show)
                branchVisibility = {};
                for (const branch of Object.keys(Branches)) {
                    branchVisibility[branch] = false;
                }
                console.log("Branch Visibility:", branchVisibility);    
                setCookie("branchVisibility", branchVisibility, 24 - ( Math.abs(statingTime - (getHour() + 12 ))));
            }
            
            for (const branch of Object.keys(Branches)) {
                if (branchVisibility[branch] === true) {
                    continue; // Skip creating innerDiv if branch is hidden
                }
                const subject = Branches[branch];
                const periods = await searchDayInTimeTable("Mon", subject, branch);

                if (periods) {

                    for (const key of Object.keys(periods)) {
                        if (String(periods[key]) === String(subject)) {
                            const div = document.getElementById("mainDiv");
                            const innerDiv = document.createElement("div");
                            innerDiv.id = "ClassDetailsDiv";
                            const h5 = document.createElement("h5");
                            const p = document.createElement("p");
                            p.textContent = "Class at Period " + key;
                            h5.textContent = branch;

                            innerDiv.appendChild(h5);
                            innerDiv.appendChild(p);
                            div.appendChild(innerDiv);
                            

                            innerDiv.addEventListener("click", async () => {
                                SelectedBranch = branch;
                                SelectedSubject = subject;
                                showInputs(SelectedBranch, subject, innerDiv);
                            });
                        }
                    }
                }
            }
            
            loadingPopup.style.display = "none";
            document.getElementById("mainDiv").style.display = "block";
            extraclass.style.display = "block";
        }

        setupCustomSelect(LessonSelect);
        setupCustomSelect(TopicSelect);
        setupCustomSelect(BranchSelect);

        confirmBranchButton.addEventListener("click", function() {
            const lesson = LessonSelect.querySelector(".select-input").value;
            const topic = TopicSelect.querySelector(".select-input").value;

            if (lesson && topic) {
                selectedLessons.add(lesson);
                selectedTopics.add(topic);
                console.log("Selected Lesson:", lesson, "Selected Topic:", topic);

                
                TopicSelect.querySelector(".select-input").value = "";
                
                SelectedLessonTopicMap.get(lesson).push(topic);
                console.log(SelectedLessonTopicMap);
                confirmBranchButton.style.display = "none";
            } else {
                alert("Please select both a lesson and a topic.");
            }
        });

        tocancleOptions.addEventListener("click", function() {
            LessonSelect.querySelector(".select-input").value = "";
            selectedLessons = new Set();
            selectedTopics = new Set();
            popup.style.display = "none";
            overlay.style.display = "none";
            BranchSelect.style.display = "none";
        });

        syllabusButton.addEventListener("click", async function() {
            if (selectedLessons.size === 0 || selectedTopics.size === 0 ) {
                if ( classCompleted )
                {
                    popup.style.display = "none";
                    overlay.style.display = "none";
                    classCompleted = false;
                    BranchSelect.style.display = "none";
                }
                else
                {
                    alert("Please confirm at least one lesson and topic.");
                    return;
                }
            }
            else{
                BranchSelect.style.display = "none";
                popup.style.display = "none";
                overlay.style.display = "none"
                loadingPopup.style.display = "block";
                console.log(SelectedLessonTopicMap);
                let FullDate = getFullDate();
                for (const [lesson, topics] of SelectedLessonTopicMap ){
                    if (topics.length > 0) {
                        // Get the current topics string for the lesson
                        console.log(topics);
                        let currentTopicsString = lessonTopicMap.get(lesson) || "";
                        let currentTopics = currentTopicsString.split(",");

                        let topicsInString = topics.join(",");
                        console.log( "selec top" + topicsInString);    
                        await addCompleteSyllabus(lesson, topicsInString, innerDivBranch, innerDivSubject, FullDate);
                        
                        currentTopics = currentTopics.filter(topic => !topics.includes(topic.trim()));
                        
                        lessonTopicMap.set(lesson, currentTopics.join(",").replace(/^,+|,+$/g, "").trim());
                    }
                }
                console.log("hbj" ,lessonTopicMap);
                await addRemainingSyllabus(lessonTopicMap, innerDivBranch, innerDivSubject)

            }
            if (innerDivInstence)
            {
                console.log(innerDivBranch);
                branchVisibility[innerDivBranch] = true;
                setCookie("branchVisibility", branchVisibility, 24 - ( Math.abs(statingTime - (getHour() + 12 ))));
                innerDivInstence.remove(); 

            }
            loadingPopup.style.display = "none";
            
        });


        logoutButton.addEventListener("click", function(){
        
            let result = confirm("Are you sure you want to logout?");
            if (!result) {
                return;
            }
            document.cookie = `${cookieuserName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
            document.cookie = `${cookicollegeName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
            document.cookie = "branchVisibility=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            window.location.href = "index.html";
        })

        extraClassButton.addEventListener("click", function(){
            showInputs(SelectedBranch, SelectedSubject, null);
        })


        extraclass.addEventListener("click", function(){
            
            BranchSelect.style.display = "block";
            popup.style.display = "block";
            let branchNames =  Object.keys(Branches);
            updateCustomSelect(BranchSelect, branchNames, "Select a Branch");

            // extraClassButton.style.display = "block";
            
            // showInputs(SelectedBranch, SelectedSubject, null);
            

        })

        async function showInputs(branch, subject, innerDiv ){
            
            loadingPopup.style.display = "block"; 
            innerDivBranch = branch;
            innerDivSubject = subject;
            innerDivInstence = innerDiv;
            if (innerDivInstence) {
                
            }

            const topics = await getSyllbus(branch, subject);
            loadingPopup.style.display = "none";
            popup.style.display = "block";
            overlay.style.display = "block";

            if (topics instanceof Map) {
                lessonTopicMap = topics;
                
                const lessonNames = Array.from(topics.keys());
                createList(lessonNames);
                updateCustomSelect(LessonSelect, lessonNames, "Select a Lesson");
                TopicSelect.querySelector(".select-input").value = ""; // Reset topics
                updateCustomSelect(TopicSelect, [], "Select Topics"); // Clear topics initially
            } else {
                classCompleted = true;
                LessonSelect.style.display = "none";
                TopicSelect.style.display = "none";
                document.getElementById("popupHeading").textContent =  "Coungrats you have completed all Topics.\n Click 'Class Completed' after the complition of the class.";
                console.log("No topics found.");
            }

        }

        fetchSubjects();