import{readCv}from'../public/js/cvread.js';import a from'assert';
let r=readCv(`HINA BALOCH
Web Developer | IT Support
Quetta, Pakistan
hina@example.com | +92 300 5550100 | linkedin.com/in/hina-b | github.com/hinab

PROFESSIONAL SUMMARY
I build and look after websites for small businesses. I enjoy
solving problems and explaining them simply.

WORK EXPERIENCE
Web Assistant – Quetta Traders
Jan 2024 - Present
• Updated the online shop every week.
• Answered customer questions by phone and email.
Office Assistant, City School
2022 to 2023
• Kept student records in Excel.

PROJECTS
Shop site: An online store for a local shop
Booking page - A simple form for a clinic

EDUCATION
BS Information Technology, City University 2020 - 2024
FSc Pre-Engineering
City College
2018 - 2020

SKILLS
Technical: HTML, CSS, JavaScript, SQL
Customer support • MS Excel

LANGUAGES
English (fluent), Urdu, Pashto

REFERENCES
Available on request`);
a.equal(r.name,'Hina Baloch');a.equal(r.role,'Web Developer, IT Support');a.equal(r.email,'hina@example.com');a.equal(r.phone,'+92 300 5550100');a.equal(r.exp.length,2);
a.equal(r.edu.length,2);a.equal(r.proj.length,2);a.deepEqual(r.langs,['English','Urdu','Pashto']);console.log('CV reader checks passed');
