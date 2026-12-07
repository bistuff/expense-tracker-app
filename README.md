# Expense Tracker Pro

Μια σύγχρονη, full-stack web εφαρμογή διαχείρισης προσωπικών εσόδων και εξόδων με **cloud συγχρονισμό**, **αυθεντικοποίηση χρηστών**, δυναμικά γραφήματα, φίλτρα, Dark Mode και εξαγωγή δεδομένων σε CSV.

## Live Demo
Δοκίμασε την εφαρμογή ζωντανά μέσω GitHub Pages:
[https://bistruff.github.io/expense-tracker-app/](https://bistruff.github.io/expense-tracker-app/)

## Screenshots
<!-- Πάρε 2-3 screenshots (π.χ. Οθόνη Σύνδεσης, Dashboard Light Mode, Dark Mode) και αντικατάστησε τα παρακάτω links -->
![Dashboard Light Mode](https://via.placeholder.com/800x400?text=Expense+Tracker+Pro+-+Light+Mode)
![Dashboard Dark Mode](https://via.placeholder.com/800x400?text=Expense+Tracker+Pro+-+Dark+Mode)

## Βασικές Λειτουργίες
- **Αυθεντικοποίηση Χρηστών (Auth):** Εγγραφή και σύνδεση με Email & Password μέσω Supabase Auth.
- **Cloud Βάση Δεδομένων & Ασφάλεια:** Αποθήκευση συναλλαγών σε PostgreSQL (Supabase) με **Row Level Security (RLS)** ώστε κάθε χρήστης να έχει πρόσβαση αποκλειστικά στα δικά του δεδομένα.
- **Συνοπτικό Dashboard:** Άμεσος υπολογισμός συνολικού υπολοίπου, εσόδων και εξόδων σε πραγματικό χρόνο.
- **Οπτικοποίηση Δεδομένων:** Διαδραστικό γράφημα κατανομής εξόδων ανά κατηγορία με `Chart.js`.
- **Φίλτρα & Αναζήτηση:** Γρήγορη εύρεση συναλλαγών με βάση την περιγραφή ή την κατηγορία (*Φαγητό, Λογαριασμοί, Μετακίνηση, Διασκέδαση, Μισθός, Άλλο*).
- **Εξαγωγή σε CSV:** Λήψη των επιλεγμένων συναλλαγών σε αρχείο `.csv` με κωδικοποίηση UTF-8 (BOM) για άψογη εμφάνιση ελληνικών στο Excel.
- **Dark / Light Mode:** Εναλλαγή θέματος με αυτόματη αποθήκευση της προτίμησης στον browser.
- **Toast Notifications:** Καθαρά μηνύματα επιβεβαίωσης και σφαλμάτων για κάθε ενέργεια του χρήστη.

## Τεχνολογίες
- **Frontend:** HTML5, CSS3 (CSS Variables, Grid/Flexbox, Responsive Design), Vanilla JavaScript (ES6 Modules)
- **Data Visualization:** Chart.js
- **Backend / Database / Auth:** Supabase (PostgreSQL + Row Level Security)
- **Hosting:** GitHub Pages

## Δομή Project
```text
expense-tracker-app/
├── index.html
├── style.css
├── README.md
└── js/
    ├── supabase.js    # Σύνδεση με Supabase, Auth & CRUD queries
    ├── storage.js     # Διαχείριση τοπικών ρυθμίσεων (Dark/Light theme)
    ├── chart.js       # Δημιουργία και ενημέρωση γραφήματος Chart.js
    ├── ui.js          # Απόδοση λίστας, συνόλων, toasts & εξαγωγή CSV
    └── app.js         # Κεντρική λογική εφαρμογής & event listeners
