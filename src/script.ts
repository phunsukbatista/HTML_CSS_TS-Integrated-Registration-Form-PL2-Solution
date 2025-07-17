(() => {
  type InputField = HTMLInputElement | null;
  type HTMLElementMap = {
    [key: string]: HTMLElement | InputField | null;
  };

  const getEl = <T extends HTMLElement>(id: string): T | null => {
    return typeof document !== "undefined" ? document.getElementById(id) as T : null;
  };

  const elements: HTMLElementMap = {
    form: getEl<HTMLFormElement>('registerForm'),
    name: getEl<HTMLInputElement>('name'),
    email: getEl<HTMLInputElement>('email'),
    emailCheck: getEl<HTMLElement>('emailCheck'),
    dob: getEl<HTMLInputElement>('dob'),
    age: getEl<HTMLInputElement>('age'),
    password: getEl<HTMLInputElement>('password'),
    confirmPassword: getEl<HTMLInputElement>('confirmPassword'),
    terms: getEl<HTMLInputElement>('terms'),
    outputMessage: getEl<HTMLElement>('outputMessage'),
    submitBtn: getEl<HTMLButtonElement>('submitBtn'),

    nameError: getEl<HTMLElement>('nameError'),
    emailError: getEl<HTMLElement>('emailError'),
    dobError: getEl<HTMLElement>('dobError'),
    passwordError: getEl<HTMLElement>('passwordError'),
    confirmPasswordError: getEl<HTMLElement>('confirmPasswordError'),
    termsError: getEl<HTMLElement>('termsError')
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const strongPassword = /^(?=.*[!@#$%^&*]).{6,}$/;

  function showFieldError(field: HTMLInputElement, message: string) {
    const errorEl = elements[`${field.id}Error`] as HTMLElement | null;
    if (errorEl) {
      errorEl.textContent = message;
      field.classList.add("highlight-error");
    }
  }

  function clearFieldError(field: HTMLInputElement) {
    const errorEl = elements[`${field.id}Error`] as HTMLElement | null;
    if (errorEl) {
      errorEl.textContent = "";
      field.classList.remove("highlight-error");
    }
  }

  function validateField(field: HTMLInputElement) {
    const val = field.value.trim();

    switch (field.id) {
      case "name":
        val === "" ? showFieldError(field, "Name is required") : clearFieldError(field);
        break;
      case "email":
        !emailRegex.test(val) ? showFieldError(field, "Invalid email") : clearFieldError(field);
        break;
      case "dob":
        val === "" ? showFieldError(field, "Date of birth is required") : clearFieldError(field);
        break;
      case "password":
        !strongPassword.test(val)
          ? showFieldError(field, "Password must be 6+ chars and include a special character")
          : clearFieldError(field);
        break;
      case "confirmPassword":
        const password = elements.password as HTMLInputElement;
        if (password && val !== password.value) {
          showFieldError(field, "Passwords do not match");
        } else {
          clearFieldError(field);
        }
        break;
    }
  }

  function calculateAge() {
    const dobInput = elements.dob as HTMLInputElement;
    const ageInput = elements.age as HTMLInputElement;
    if (!dobInput || !ageInput) return;

    const dobVal = dobInput.value;
    const dobDate = new Date(dobVal);
    const today = new Date();
    let age = today.getFullYear() - dobDate.getFullYear();
    const m = today.getMonth() - dobDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) {
      age--;
    }
    ageInput.value = dobVal ? age.toString() : '';
  }

  function toggleVisibility(id: string) {
    const field = getEl<HTMLInputElement>(id);
    if (field) {
      field.type = field.type === "password" ? "text" : "password";
    }
  }

  function isFormCompletelyValid(): boolean {
    const name = elements.name as HTMLInputElement;
    const email = elements.email as HTMLInputElement;
    const dob = elements.dob as HTMLInputElement;
    const password = elements.password as HTMLInputElement;
    const confirmPassword = elements.confirmPassword as HTMLInputElement;
    const terms = elements.terms as HTMLInputElement;

    return (
      name?.value.trim() !== "" &&
      emailRegex.test(email?.value.trim()) &&
      dob?.value.trim() !== "" &&
      strongPassword.test(password?.value.trim()) &&
      confirmPassword?.value.trim() === password?.value.trim() &&
      terms?.checked
    );
  }

  function updateSubmitState() {
    const submitBtn = elements.submitBtn as HTMLButtonElement;
    if (submitBtn) {
      submitBtn.disabled = !isFormCompletelyValid();
    }
  }

  function validateForm() {
    ["name", "email", "dob", "password", "confirmPassword"].forEach((id) => {
      const field = elements[id] as HTMLInputElement;
      if (field) validateField(field);
    });

    const terms = elements.terms as HTMLInputElement;
    const termsError = elements.termsError as HTMLElement;
    if (!terms?.checked) {
      if (termsError) termsError.textContent = "You must accept terms";
    } else if (termsError) {
      termsError.textContent = "";
    }

    const outputMessage = elements.outputMessage as HTMLElement;
    const valid = document.querySelectorAll(".highlight-error").length === 0 && terms?.checked;

    if (outputMessage) {
      outputMessage.textContent = valid ? "Registration successful!" : "Please fix the errors above.";
      outputMessage.className = valid ? "success" : "error";
    }

    updateSubmitState();
  }

  function clearForm() {
    const form = elements.form as HTMLFormElement;
    form?.reset();
    (elements.age as HTMLInputElement).value = "";
    (elements.outputMessage as HTMLElement).textContent = "";
    (elements.emailCheck as HTMLElement).textContent = "";
    (elements.submitBtn as HTMLButtonElement).disabled = true;

    Object.keys(elements).forEach((key) => {
      if (key.endsWith("Error")) {
        const el = elements[key] as HTMLElement;
        if (el) el.textContent = "";
      }
    });

    const inputs = form?.querySelectorAll("input");
    inputs?.forEach((input) => input.classList.remove("highlight-error"));
  }

  function setupEvents() {
    const form = elements.form as HTMLFormElement;
    form?.addEventListener("submit", function (e) {
      e.preventDefault();
      validateForm();
    });

    const terms = elements.terms as HTMLInputElement;
    terms?.addEventListener("change", updateSubmitState);

    ["name", "email", "dob", "password", "confirmPassword"].forEach((id) => {
      const field = elements[id] as HTMLInputElement;
      const emailCheck = elements.emailCheck as HTMLElement;

      field?.addEventListener("blur", () => {
        validateField(field);
        updateSubmitState();
      });

      field?.addEventListener("input", () => {
        validateField(field);
        updateSubmitState();

        if (id === "email" && emailCheck) {
          emailCheck.textContent = emailRegex.test(field.value) ? "✓" : "";
        }
      });
    });

    (elements.dob as HTMLInputElement)?.addEventListener("blur", calculateAge);

    if (typeof window !== "undefined") {
      (window as any).toggleVisibility = toggleVisibility;
      (window as any).clearForm = clearForm;
      (window as any).calculateAge = calculateAge;
    }
  }

  function init() {
    setupEvents();
    updateSubmitState();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
