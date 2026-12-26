# DIGITAL HERITAGE PRESERVATION AND CULTURAL INFORMATION PORTAL
## ("Dharohar" — A Community Project Report)

**Visvesvaraya Technological University, Belagavi – 590018**

Submitted in partial fulfillment of the requirements for the award of the degree of
**BACHELOR OF ENGINEERING**
in
**ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING**

### Submitted by
| Name | USN |
| :--- | :--- |
| Anchita Arun Naik | 4CB25AI011 |
| Kavya Naykodi | 4CB25AI047 |
| K Jahnavi | 4CB25AI044 |

**Under the Guidance of:**
**Dr. Sujatha M**
Associate Professor, Department of Artificial Intelligence and Machine Learning

**DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING**
**CANARA ENGINEERING COLLEGE**
*(An Autonomous Institution Affiliated with VTU, Belagavi and Recognized by AICTE, Accredited by NAAC 'A' GRADE)*
Sudhindra Nagar, Benjanapadavu, Mangaluru – 574219, Karnataka
**2026–27**

---

## CERTIFICATE

This is to certify that the community project work entitled **“Digital Heritage Preservation and Cultural Information Portal”** is carried out by:

- **Anchita Arun Naik** (`4CB25AI011`)
- **Kavya Naykodi** (`4CB25AI047`)
- **K Jahnavi** (`4CB25AI044`)

the bonafide students of III Semester, Artificial Intelligence and Machine Learning, in partial fulfillment for the award of Bachelor of Engineering in Artificial Intelligence and Machine Learning of the Visvesvaraya Technological University, Belagavi during the academic year 2026–2027. The report has been reviewed and is approved as it satisfies the academic requirements prescribed for the community project work.

| **Dr. Sujatha M** | **Dr. Basappa B Kodada** |
| :--- | :--- |
| Associate Professor | Head of the Department |
| **Project Guide** | **Dept. of AI & ML** |

**External Viva:**
1. Examiner's Name: ___________________________  Signature with Date: ___________________________
2. Examiner's Name: ___________________________  Signature with Date: ___________________________

---

## DECLARATION

We hereby declare that the community project report entitled **Digital Heritage Preservation and Cultural Information Portal** is a record of the work carried out by us under the guidance of **Dr. Sujatha M**, Associate Professor, Department of Artificial Intelligence and Machine Learning, Canara Engineering College. We further declare that this work has been prepared for the academic requirements of the Bachelor of Engineering degree and has not been submitted elsewhere for the award of any other degree or diploma.

- **Anchita Arun Naik** (`4CB25AI011`)
- **Kavya Naykodi** (`4CB25AI047`)
- **K Jahnavi** (`4CB25AI044`)

---

## ACKNOWLEDGEMENT

We dedicate this page to acknowledge and thank those responsible for the shaping of the project. Without their guidance and help, the experience while constructing the project report would not have been so smooth and efficient. We sincerely thank **Dr. Sujatha M**, Community Project Guide, Associate Professor, Department of Artificial Intelligence and Machine Learning, for her guidance and valuable suggestions which helped us to complete this project. We also thank **Dr. Dhananjaya G M**, Community Project Coordinator, Department of Artificial Intelligence and Machine Learning, for his consistent encouragement. We owe a profound gratitude to **Dr. Basappa B Kodada**, Head of the Department, Artificial Intelligence and Machine Learning, whose kind support and guidance helped us to complete this work successfully. We also take this opportunity to thank **Dr. Demian Antony D'Mello**, Dean Academics and Vice-Principal, and **Dr. Mahesh Prasanna K**, Principal, for their support and encouragement.

We would like to thank all faculty and staff of the Department of Artificial Intelligence and Machine Learning who have always been with us, extending their support, precious suggestions, guidance, and encouragement throughout the project. We also express our gratitude to our beloved friends and parents for their constant encouragement and support.

- **Anchita Arun Naik**
- **Kavya Naykodi**
- **K Jahnavi**

---

## ABSTRACT

Cultural heritage is a vital foundation of community identity, and modern web and artificial intelligence technologies provide sustainable ways to document, safeguard, and share it. Many local heritage sites, architectural traditions, folk arts, manuscripts, and oral histories exist only on fragile paper or in the memory of community elders, leaving them vulnerable to permanent loss. Existing national and international portals concentrate primarily on major institutional collections, providing limited coverage of grassroots sites and community-led narratives.

This project designs and develops **Dharohar — Digital Heritage Preservation and Cultural Information Portal**, a full-stack, responsive, multilingual web application built with **React, TypeScript, Vite, Tailwind CSS, Node.js, Express.js, Prisma ORM, and PostgreSQL** (with an embedded SQLite development mode). The portal documents historical monuments, temples, museums, traditional arts and crafts, folk music, dance forms, festivals, traditional cuisine, historical documents, manuscripts, oral histories, and cultural traditions across India—while remaining extensible to regional sites such as Kudroli Shree Gokarnanatha Temple in Mangaluru and other global cultures.

Key implemented capabilities include a searchable and filterable Heritage Discovery catalog (grid/list views and pagination), rich Heritage Detail pages with historical timelines and embedded maps, an interactive **Leaflet.js + OpenStreetMap** atlas powered by real database coordinates, a centralized Digital Heritage Archive with file uploads and licensing metadata, a Cultural Stories & Traditions reader, a global cross-entity search engine with result highlighting, a **Groq-powered AI Heritage Assistant** (`openai/gpt-oss-120b` with Gemini and grounded archive fallbacks) that prioritizes verified portal records and generates concise summaries, multilingual support (**English, Kannada, and Hindi**), light/dark themes, secure JWT authentication with role-based access control (**Visitor, Registered User, Contributor, and Administrator**), a personalized User Dashboard, and a full Admin Console with contribution approval workflows, notifications, and live **Recharts** analytics. All 41 automated API, security, upload, proxy, and RBAC tests passed, validating the platform's readiness for education, tourism, research, and community preservation.

**Keywords:** Artificial Intelligence, Community Participation, Cultural Heritage, Digital Archive, Groq LLM, Heritage Preservation, Leaflet Maps, Multilingual Web Portal, PostgreSQL, Prisma ORM, React, Role-Based Access Control.

---

## TABLE OF CONTENTS

- Abstract ......................................................................................... i
- List of Figures ................................................................................ iv
- List of Tables ................................................................................. v
- **Chapter 1: Introduction** .................................................................. 1
  - 1.1 Background
  - 1.2 Need for the Project
  - 1.3 Scope
  - 1.4 Technologies Overview
  - 1.5 Organization of the Report
- **Chapter 2: Community / Societal Problem Identification and Objectives**
  - 2.1 Review of Existing Work
  - 2.2 Comparative Summary
  - 2.3 Gaps Observed
  - 2.4 Problem Statement and Objectives
- **Chapter 3: Stakeholder Details and Survey**
  - 3.1 Stakeholder Details
  - 3.2 Survey Details and Questionnaire
- **Chapter 4: Proposed Solution and System Design**
  - 4.1 Proposed Solution (Dharohar Portal)
  - 4.2 Methodology and System Architecture
  - 4.3 Database Design (24 Normalized Models)
  - 4.4 Requirement Specification (Functional, Non-Functional, Hardware/Software)
- **Chapter 5: Implementation**
  - 5.1 Application Modules and Pages
  - 5.2 REST API Architecture
  - 5.3 AI Heritage Assistant (Groq Integration & Grounding)
  - 5.4 Security and Role-Based Access Control
  - 5.5 Multilingual Support and Design System
  - 5.6 Implementation Screenshots Guide
  - 5.7 Tools and Technologies
- **Chapter 6: Testing, Results, and Feedback**
  - 6.1 Testing Strategy and Automated Test Results
  - 6.2 Functional and Security Test Cases
  - 6.3 Feedback from Stakeholders
  - 6.4 Limitations
  - 6.5 Output Screenshots Guide
- **Chapter 7: Outcome and Impact**
- **Chapter 8: Conclusion and Future Work**
  - 8.1 Conclusion
  - 8.2 Future Work
- **Bibliography**
- **Appendix A:** Evidence of Community / Societal Outreach
- **Appendix B:** Community / Societal Project Rubrics (CIE & SEE)
- **Appendix C:** Stakeholder Feedback Form
- **Appendix D:** Sustainable Development Goals (SDG) Mapping

---

## LIST OF FIGURES

| Figure No. | Title |
| :--- | :--- |
| Figure 4.1 | Methodology and Editorial Approval Workflow of the Dharohar Portal |
| Figure 4.2 | High-Level Full-Stack System Architecture Diagram |
| Figure 4.3 | Website Navigation and Module Structure of the Dharohar Portal |
| Figure 5.1 | Home Page — Hero Banner, Search Bar, Live Stats, and Categories |
| Figure 5.2 | Heritage Discovery Page — Filters, Sorting, Grid/List Views |
| Figure 5.3 | Heritage Details Page — Timeline, Embedded Map, and AI Summary |
| Figure 5.4 | Interactive Heritage Map (Leaflet.js + OpenStreetMap) |
| Figure 5.5 | Digital Heritage Archive with Preview and Upload Modal |
| Figure 5.6 | Community Contribution Submission Form |
| Figure 5.7 | Dharohar AI Heritage Guide Chatbot (Groq-Powered Grounded Replies) |
| Figure 6.1 | Global Search Results with Term Highlighting |
| Figure 6.2 | Personalized User Dashboard (Bookmarks, Contributions, Notifications) |
| Figure 6.3 | Administrator Dashboard — Live DB Metrics & Recharts Analytics |
| Figure A.1 | Kudroli Shree Gokarnanatha Temple, Mangaluru (GPS Field Visit Photo) |
| Figure A.2 | Team Members During the Field Visit (22 November 2026) |

---

## LIST OF TABLES

| Table No. | Title |
| :--- | :--- |
| Table 2.1 | Comparison of Existing Platforms with the Proposed Dharohar Portal |
| Table 3.1 | Stakeholders of the Digital Heritage Preservation Portal |
| Table 3.2 | Field Survey Details (Kudroli Shree Gokarnanatha Temple) |
| Table 4.1 | Core Database Models (Prisma ORM — PostgreSQL / SQLite) |
| Table 4.2 | Technologies Identified and Implemented in the Project |
| Table 5.1 | Summary of REST API Endpoint Groups |
| Table 5.2 | Seeded Demonstration Dataset Overview |
| Table 5.3 | User Roles and Permissions Matrix (RBAC) |
| Table 6.1 | Comprehensive Functional, Security, and Integration Test Cases |
| Table 6.2 | Summary of Automated Verification Suites |

---

## Chapter 1: Introduction

### 1.1 Background
Heritage encompasses the monuments, sacred architecture, traditions, festivals, classical arts, crafts, historical manuscripts, and oral narratives passed from one generation to the next. Together, tangible and intangible heritage form the cultural identity of communities. In culturally rich regions such as coastal Karnataka and across India, thousands of historic temples, stepwells, palaces, folk art lineages, and local oral histories remain documented only in ageing print materials or in the collective memory of elderly custodians.

When physical manuscripts deteriorate or knowledgeable elders pass away, irreplaceable cultural knowledge is lost permanently. Recognizing this global urgency, UNESCO adopted the *Charter on the Preservation of the Digital Heritage* in October 2003 [1], accompanied by technical preservation guidelines prepared by the National Library of Australia [2], as well as the *Convention for the Safeguarding of the Intangible Cultural Heritage* in 2003 [3].

To translate these global preservation principles into an accessible, community-driven digital platform, this project develops **Dharohar — Digital Heritage Preservation and Cultural Information Portal**. During our field visit to **Kudroli Shree Gokarnanatha Temple** in Mangaluru on **22 November 2026**, our team observed firsthand the depth of local history, architectural craftsmanship, and festival traditions held by a single community institution—and how little structured, verified digital information is available to students, visitors, and researchers online.

### 1.2 Need for the Project
The project addresses four critical societal and technical needs:
1. **Risk of Loss:** Local heritage sites, traditional arts, palm-leaf manuscripts, and oral histories are deteriorating or fading without systematic digitization.
2. **Fragmented Documentation:** Existing cultural records are scattered across paper archives, private photo collections, and memory, making them difficult to discover or preserve.
3. **Limited Verified Local Access:** Students, tourists, and researchers lack a single trustworthy, mobile-friendly portal providing verified histories, interactive maps, source references, and multilingual access.
4. **Absence of Moderated Community Input and AI Guidance:** Conventional heritage websites do not allow citizens to submit local knowledge through a safe editorial review pipeline or query verified archival records through a conversational AI assistant.

### 1.3 Scope
The implemented **Dharohar** platform delivers a complete, production-ready full-stack web application accessible across mobile phones, tablets, and desktop browsers. The scope covers:
- **Public Discovery & Exploration:** Home Page, Heritage Discovery Catalog (12 categories with filtering, sorting, grid/list layouts, and pagination), dedicated Heritage Details pages (galleries, timelines, architecture, references, bookmarking, sharing, and correction/feedback submission), Interactive Heritage Map, Digital Heritage Archive, Cultural Stories & Traditions reader, and Global Cross-Entity Search Engine.
- **Community Contribution & Editorial Moderation:** Authenticated users submit heritage entries and media uploads (`PENDING` status enforced); administrators inspect references, approve/reject/request edits, automatically publish approved records, and notify contributors.
- **AI-Powered Heritage Assistant:** Backend-proxied **Groq API** conversational guide (`openai/gpt-oss-120b`) and automated text summarization grounded directly in verified database records (with Gemini and local archive fallbacks).
- **Multilingual & Theme Accessibility:** Interface localization in **English (`en`), Kannada (`kn`), and Hindi (`hi`)**, database-backed reviewed translations, and Light/Dark modes.
- **Administration & Analytics:** Role-based Admin Console featuring heritage CRUD, archive moderation, cultural story management, user role/status controls, system configuration diagnostics, and live **Recharts** analytics.
- **Sample National Coverage with Local Extensibility:** Seeded with 16 representative Indian heritage sites across 10 states (including Karnataka monuments such as Hampi, Mysore Palace, Pattadakal, and Yakshagana) plus 10 cultural traditions and 10 archive items, while allowing local sites such as Kudroli Shree Gokarnanatha Temple to be submitted and published directly through the portal workflow.

Items kept outside the current release for future work include a native mobile app (Android/iOS), 3D/AR virtual tours, and expansion to additional regional languages such as Tulu, Konkani, Tamil, and Malayalam.

### 1.4 Technologies Overview
**Dharohar** is engineered as a modern decoupled full-stack web application:
- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v3, Radix UI primitives, Lucide React icons, Framer Motion, TanStack Query v5, React Hook Form, Zod, Recharts, React Router DOM v6, and Leaflet.js + OpenStreetMap.
- **Backend:** Node.js, Express.js v4, TypeScript, JWT authentication with HTTP-only cookies, `bcryptjs`, Helmet, CORS allowlisting, `express-rate-limit`, Zod validation, and Multer upload handling.
- **Database & ORM:** Prisma ORM v5 managing **PostgreSQL 16** in production (with full-text search) and an identical **SQLite** mirror schema (`schema.dev.prisma`) for zero-setup local execution.
- **Storage & AI:** Supabase Storage (with local disk fallback under `server/uploads/`), **Groq API** (`openai/gpt-oss-120b` with fallback chain to `openai/gpt-oss-20b` and `qwen/qwen3.8-27b`), and optional Gemini API fallback.
- **Deployment:** Docker, Docker Compose, and Nginx reverse proxy configuration.

### 1.5 Organization of the Report
This report is structured across eight chapters and four appendices. Chapter 1 introduces the background, need, scope, and technology overview. Chapter 2 reviews existing heritage platforms, compares gaps, and defines the problem statement and objectives. Chapter 3 documents stakeholder roles and the field survey conducted at Kudroli Shree Gokarnanatha Temple. Chapter 4 details the proposed solution, system architecture, database design, and requirement specifications. Chapter 5 describes implementation modules, REST APIs, AI grounding, security, and tools. Chapter 6 presents comprehensive test results, stakeholder feedback, and limitations. Chapter 7 discusses outcomes and societal impact, and Chapter 8 concludes with future enhancements. Appendices A–D provide outreach evidence, evaluation rubrics, stakeholder feedback forms, and UN SDG mappings.

---

## Chapter 2: Community / Societal Problem Identification and Objectives

### 2.1 Review of Existing Work
Before designing the **Dharohar** portal, four major global and national cultural preservation initiatives were reviewed.

#### 2.1.1 UNESCO Charter on the Preservation of the Digital Heritage
Adopted by the UNESCO General Conference on 17 October 2003 [1], this Charter recognizes that digital heritage is at risk of loss and emphasizes safeguarding cultural knowledge for present and future generations. Supporting technical guidelines prepared by the National Library of Australia [2] describe preservation workflows and metadata discipline. However, these are policy and reference frameworks rather than an operational web tool communities can use to publish local records.

#### 2.1.2 Europeana
Launched on 20 November 2008 by the European Union [4], Europeana aggregates digitized collections from European libraries, museums, and archives into a single searchable web portal. While it demonstrates the power of centralized metadata and unified discovery, its scope covers European institutions and does not serve small Indian community sites or Indian regional languages.

#### 2.1.3 Google Arts & Culture
Google Arts & Culture [7] presents high-resolution artworks, virtual exhibitions, and historical stories contributed by partner museums worldwide. Despite strong visual presentation, participation depends on institutional partnerships; grassroots temples, village festivals, and oral traditions of elders are generally excluded.

#### 2.1.4 Indian Culture Portal
Launched on 10 December 2019 by the Ministry of Culture, Government of India, and developed by IIT Bombay [5], the Indian Culture Portal aggregates tangible and intangible heritage collections from national Ministry organizations in Hindi and English [6]. However, its top-down national pipeline limits ordinary citizens, students, and local temple committees from contributing verified local records or querying interactive site summaries via an AI guide.

### 2.2 Comparative Summary

**Table 2.1: Comparison of Existing Work with the Proposed Dharohar Portal**

| Work / Platform | Developed By | Main Content | Key Gap / Advantage |
| :--- | :--- | :--- | :--- |
| UNESCO Charter (2003) | UNESCO | Policy principles for preserving digital heritage | Policy framework only; not a software tool for communities |
| Europeana | European Union | Digitized collections of European institutions | Focused on Europe; institutional contributions only |
| Google Arts & Culture | Google | Artworks & exhibitions from partner museums | Partner-restricted; excludes small local sites & elders' stories |
| Indian Culture Portal | Ministry of Culture, Govt. of India / IIT Bombay | National cultural resources (Hindi & English) | National-level institutional sourcing; limited local contribution & Kannada support |
| **Proposed Dharohar Portal** | **Students of this Project** | **Monuments, temples, traditions, festivals, manuscripts, archive, maps & AI guide** | **Moderated community contributions, EN/KN/HI support, interactive Leaflet map, Groq AI grounded assistant, RBAC & admin analytics** |

### 2.3 Gaps Observed
1. Large portals focus heavily on institutional and national collections, leaving smaller regional heritage sites sparsely documented.
2. Oral traditions, folk performances, and local manuscripts held by elders lack a structured digital submission workflow.
3. Regional language accessibility—particularly in **Kannada** alongside **Hindi** and **English**—remains limited.
4. Ordinary citizens rarely have a safe, moderated way to contribute records and corrections without compromising historical accuracy.
5. Few portals combine interactive geospatial maps, digital archiving with licensing metadata, and **source-grounded AI assistance** that avoids fabricating unverified historical claims.

### 2.4 Problem Statement and Objectives

**Problem Statement:**
Cultural heritage sites, architectural landmarks, traditional arts, festivals, and oral histories are gradually fading as documentation remains scattered across fragile paper records or held solely in community memory. Existing platforms lack a unified, accessible, multilingual, and moderated full-stack digital portal where communities can preserve, verify, map, search, and interactively explore both tangible and intangible heritage using reliable information.

**Project Objectives:**
1. To design and build a normalized digital database (`PostgreSQL` + `Prisma ORM`) capable of storing tangible heritage sites, cultural stories, festivals, manuscripts, media resources, timelines, tags, translations, and audit logs.
2. To develop a responsive, accessible, multilingual (`English`, `Kannada`, `Hindi`) web interface with light/dark themes for easy discovery of cultural heritage across mobile and desktop devices.
3. To implement an interactive geospatial map (`Leaflet.js + OpenStreetMap`) using real database coordinates with category-colored markers, search, and filtering.
4. To enable community participation through an authenticated contribution and correction workflow with mandatory administrator verification, auto-publishing, and status notifications.
5. To integrate a grounded, backend-secured **AI Heritage Assistant (`Groq API`)** that answers questions and summarizes historical descriptions while prioritizing verified portal records and displaying source links.
6. To build a comprehensive **Admin Dashboard** with role-based access control, content moderation, user management, and real-time database analytics (`Recharts`).

---

## Chapter 3: Stakeholder Details and Survey

### 3.1 Stakeholder Details
Table 3.1 summarizes the key stakeholder groups involved in or benefiting from the Dharohar portal.

**Table 3.1: Stakeholders of the Digital Heritage Preservation Portal**

| Stakeholder | Role and Interest |
| :--- | :--- |
| Temple Management (Kudroli Shree Gokarnanatha Temple, Mangaluru) | Source of verified local history, architecture, and festival information; granted permission for the field visit and information collection |
| Elders and Local Community Members | Custodians of oral histories, traditions, and old records; contribute new entries and suggest historical corrections |
| Students and Young People | Learn about local and national heritage via an engaging, multilingual, AI-assisted web platform |
| Tourists and Visitors | Discover heritage places, cultural festivals, archival photography, and interactive map locations |
| Researchers and Educators | Reference curated records, historical timelines, licenses, and digitized archival materials for study and teaching |
| Portal Administrator / Curators | Review, verify, edit, approve, or reject submitted records and manage platform users, analytics, and settings |

Our team visited **Kudroli Shree Gokarnanatha Temple, Mangaluru**, on **22 November 2026** to meet temple representatives and understand practical requirements for collecting and verifying local heritage records. A permission / No Objection letter for the visit was received, and GPS-tagged photographs were captured (see Appendix A).

### 3.2 Survey Details and Questionnaire

**Table 3.2: Survey Details**

| Sl. No. | Survey Parameter | Information |
| :---: | :--- | :--- |
| 1 | Date of Survey | 22 November 2026 |
| 2 | Place of Survey | Kudroli Shree Gokarnanatha Temple, Kudroli, Kodaibail, Mangaluru – 575003 |
| 3 | Students Participated | Anchita Arun Naik, Kavya Naykodi, K Jahnavi |
| 4 | Temple Staff Interacted | Lokesh Shanthi |
| 5 | Purpose of Visit | To collect historical, architectural, and cultural information and assess community preservation needs |

**Key Questions Explored During Stakeholder Interaction:**
- How familiar are visitors and younger generations with the history and traditions of nearby heritage places?
- Where do community members currently search for reliable cultural and festival information?
- Would students, elders, and tourists use a dedicated, mobile-friendly digital heritage portal?
- Which languages should the portal prioritize (**Kannada**, **English**, **Hindi**)?
- Would local custodians and visitors be willing to contribute photographs, references, or oral histories if entries are verified by an administrator before publishing?

The interaction confirmed strong community support for a verified, bilingual/multilingual web platform combining clear historical facts, photographs, maps, and controlled community submissions.

---

## Chapter 4: Proposed Solution and System Design

### 4.1 Proposed Solution — Dharohar Portal
**Dharohar** is a full-stack **Digital Heritage Preservation and Cultural Information Portal** engineered for durability, trust, accessibility, and community participation. Unlike a static informational website, every statistic, heritage entry, map marker, bookmark, notification, review, and analytics chart is driven by live backend APIs and a normalized relational database.

**Example Structured Heritage Record:**

| Field | Example Entry (Seeded — Hampi / Local Extensible Model) |
| :--- | :--- |
| Title & Subtitle | Hampi — Group of Monuments *(Capital of the Vijayanagara Empire)* |
| Category & Type | Historical Monuments • Tangible Heritage • UNESCO World Heritage |
| Location & GPS | Hampi, Vijayanagara, Karnataka (`15.3350, 76.4600`) |
| Historical Period | 14th–16th Century CE (`1336–1565 CE`) |
| Narrative Sections | Short Summary, Detailed Description, Historical Background, Cultural Significance, Architectural Info |
| Timeline | 1336 CE Founding → 1509 CE Krishnadevaraya → 1565 CE Talikota → 1986 CE UNESCO |
| Media & Archive | High-resolution photographs, linked archive plates, licensing metadata |
| References & Attribution | ASI Catalogue, UNESCO Ref. 241, Domingo Paes Chronicle (1520) |
| Interactive Tools | Bookmark, Share, AI Summary, Correction/Feedback Form, Embedded Leaflet Map |

*(Local entries such as Kudroli Shree Gokarnanatha Temple follow this exact schema and can be added via the Contribute form and approved by an Administrator.)*

**Four User Roles:**
1. **Visitor:** Browses heritage records, maps, stories, archives, search, language switcher, and grounded AI assistant.
2. **Registered User (`USER`):** Saves bookmarks, views history, submits corrections/feedback, submits contributions, tracks status, receives notifications, and manages profile settings.
3. **Contributor (`CONTRIBUTOR`):** Automatically upgraded from `USER` upon approval of their first heritage contribution; maintains full submission and archival upload capabilities.
4. **Administrator (`ADMIN`):** Full access to heritage CRUD, contribution moderation (approve/reject/request edits with auto-publish), archive moderation, user management, story management, system diagnostics, and live Recharts analytics.

### 4.2 Methodology and System Architecture

```mermaid
flowchart LR
  S["Heritage Sources<br/>(Elders, Books, Site Visits, Media)"] --> C["Contributors Submit<br/>via /contribute Form"]
  C --> Q["Saved as PENDING<br/>(DB + Admin Notification)"]
  Q --> A{"Admin Editorial Review<br/>(/admin/contributions)"}
  A -- "Approve" --> P["Auto-Published to HeritageItem<br/>+ User Promoted to CONTRIBUTOR"]
  A -- "Request Edits / Reject" --> N["Status + Review Notes<br/>Notified to Contributor"]
  P --> DB[("PostgreSQL / SQLite<br/>(Prisma ORM — 24 Models)")]
  DB --> API["Express.js REST API<br/>(JWT, Zod, Rate Limit, Groq AI)"]
  API --> UI["React + TypeScript SPA<br/>(EN / KN / HI • Light / Dark)"]
  UI --> U["Visitors, Students, Tourists,<br/>Researchers & Community"]
```

**Figure 4.1:** *Methodology and Editorial Approval Workflow of the Dharohar Portal.*

```mermaid
flowchart TD
  Client["React 18 + Vite + Tailwind Client<br/>(TanStack Query, Leaflet, Recharts, Framer Motion)"]
  API["Express.js + TypeScript API Server<br/>(Helmet, CORS, Rate Limiter, Zod, Multer)"]
  Prisma["Prisma ORM v5"]
  DB[("PostgreSQL 16 (Prod) / SQLite (Dev)")]
  Store["Supabase Storage / Local Disk (/uploads)"]
  Groq["Groq AI API (openai/gpt-oss-120b)<br/>+ Gemini & Archive Fallback"]
  OSM["OpenStreetMap Tile Server"]

  Client -- "HTTPS / JSON + JWT Cookie" --> API
  Client -- "Map Tiles" --> OSM
  API --> Prisma --> DB
  API --> Store
  API -- "Grounded Context" --> Groq
```

**Figure 4.2:** *High-Level Full-Stack System Architecture Diagram.*

**Website Navigation Structure (Figure 4.3):**
- **Home (`/`)** → Hero Search, Live Stats, 12 Categories, Featured Monuments, Cultural Traditions, Map Preview, Recent Acquisitions, Featured Stories, Contribution CTA, Newsletter Dispatch.
- **Discover (`/discover`)** → Filterable catalog, grid/list toggle, sort, pagination → **Heritage Detail (`/heritage/:slug`)**.
- **Heritage Map (`/map`)** → Full interactive Leaflet atlas with category legend & sidebar list.
- **Digital Archive (`/archive`)** → Preview modal, media upload, licensing metadata, download counter.
- **Traditions (`/stories`)** → Festivals, folk dance, music, oral traditions, recipes, handicrafts reader.
- **Global Search (`/search`)** → Cross-entity search with term highlighting & recent history.
- **Contribute (`/contribute`)** → Authenticated submission form with file upload & status workflow.
- **Auth (`/login`, `/register`, `/forgot-password`)** → Secure sign-in, signup, password recovery.
- **User Dashboard (`/dashboard`)** → Bookmarks, contributions, recently viewed, notifications, profile.
- **Admin Console (`/admin`)** → Overview, Heritage CRUD, Contributions Queue, Archive, Content, Users, Analytics, System Settings.

### 4.3 Database Design (24 Normalized Models)
The database schema (`prisma/schema.prisma` for PostgreSQL and mirrored `prisma/schema.dev.prisma` for SQLite) normalizes all entities with primary keys, foreign keys, unique constraints, cascading rules, timestamps, and performance indexes.

**Table 4.1: Database Models Implemented in Prisma ORM**

| Group | Models | Purpose |
| :--- | :--- | :--- |
| Identity & Auth | `User`, `UserProfile`, `PasswordResetToken` | Accounts, roles, profile metadata, secure SHA-256 reset tokens |
| Core Heritage | `HeritageCategory`, `HeritageItem`, `HeritageImage`, `HeritageLocation`, `HeritageTimeline`, `HeritageViewLog` | Categories, monument/tradition records, image galleries, GPS coordinates, chronological milestones, view analytics |
| Archive & Stories | `ArchiveResource`, `CulturalStory` | Multi-format archival files with license/copyright info; festivals, dances, music, recipes & oral traditions |
| Community Workflow | `Contribution`, `Bookmark`, `Review`, `Notification` | Moderated submissions (`PENDING` → `APPROVED`), saved favorites, user corrections/feedback, status alerts |
| Discovery & Taxonomy | `Tag`, `HeritageTag`, `SearchHistory` | Tagging taxonomy and logged search queries |
| Multilingual | `Language`, `Translation` | Supported locales (`en`, `kn`, `hi`) and editor-reviewed translated fields |
| AI Assistant | `AIConversation`, `AIMessage` | Persistent chat threads, linked JSON sources, verification flag, and provider log |
| Platform Support | `NewsletterSubscriber`, `PlatformSetting` | Newsletter subscriptions and configurable platform metadata |

### 4.4 Requirement Specification

**Functional Requirements:**
- Allow public browsing of heritage sites, cultural stories, festivals, digital archive resources, and interactive maps.
- Support cross-entity global search with autocomplete suggestions, result highlighting, and multi-facet filtering.
- Display exact geographical coordinates on Leaflet/OpenStreetMap with category-colored markers and popup cards.
- Provide multilingual interface switching (`English`, `Kannada`, `Hindi`) and reviewed database translations.
- Provide secure registration, login, logout, forgot/reset password, and profile management.
- Allow authenticated users to bookmark sites, upload archival media, submit corrections/feedback, and contribute heritage records saved as `PENDING`.
- Enforce administrator-only moderation to approve (auto-publish), reject, or request edits on submissions, manage users/roles, and view real-time analytics.
- Provide a grounded AI assistant for heritage Q&A and automatic text summarization while keeping API keys strictly server-side.

**Non-Functional Requirements:**
- **Usability & Accessibility:** Clean museum-grade typography, high contrast light/dark themes, semantic HTML, keyboard navigation, and alt text.
- **Responsiveness:** Mobile-first layouts tested cleanly across phone, tablet, and desktop breakpoints.
- **Performance:** Code-split Vite production bundles (`vendor`, `motion`, `map`, `charts`), lazy-loaded images, pagination, and TanStack Query caching.
- **Security:** `bcryptjs` password hashing, HTTP-only JWT cookies, RBAC enforcement, Zod validation, Helmet security headers, CORS allowlisting, API rate limiting, strict MIME/extension upload checks, and zero secret exposure in client bundles.
- **Maintainability & Portability:** Dual PostgreSQL/SQLite Prisma schemas, modular Express routes, Docker & Docker Compose packaging, and complete technical documentation.

**Hardware & Software Requirements:**
- *End Users:* Any smartphone, tablet, or computer with a modern web browser (Chrome, Brave, Edge, Firefox, Safari) and internet access.
- *Development / Deployment:* Node.js 20+ LTS (verified on `v26.15.1`), npm, PostgreSQL 16 (or embedded SQLite for local dev), Git/Docker (optional), and an optional Groq API key.

**Table 4.2: Technologies Identified and Implemented in the Project**

| Layer / Purpose | Technology Implemented | Role in Dharohar Portal |
| :--- | :--- | :--- |
| Frontend Framework | React 18, TypeScript, Vite 6 | Fast modular SPA with code-splitting & strict type safety |
| Styling & UI | Tailwind CSS v3, Radix UI, Lucide Icons, Framer Motion | Responsive museum-grade design system, light/dark themes & animations |
| Data & Forms | TanStack Query v5, React Hook Form, Zod | Server state caching, form handling & client-side schema validation |
| Backend API | Node.js, Express.js v4, TypeScript | Modular REST API server with middleware & centralized error handling |
| Database & ORM | PostgreSQL 16 (Prod), SQLite (Dev), Prisma ORM v5 | 24 normalized models, migrations, indexing & full-text search |
| Auth & Security | JWT, HTTP-only Cookies, `bcryptjs`, Helmet, Rate Limit | Secure authentication, strict RBAC & OWASP-aligned API hardening |
| File Storage | Multer, Supabase Storage + Local Fallback | Validated multi-format uploads (images, PDF, audio, video) |
| Maps | Leaflet.js + OpenStreetMap | Interactive atlas using real stored GPS coordinates |
| AI Assistant | Groq API (`openai/gpt-oss-120b`) + Gemini & Local Fallback | Grounded heritage Q&A chatbot & text summarization |
| Analytics | Recharts | Real-time admin charts (categories, states, top views, 6-month trend) |
| Localization | Custom i18n (`en`, `kn`, `hi`) + DB `Translation` | Multilingual interface & reviewed cultural translations |
| DevOps | Docker, Docker Compose, Nginx | Containerized production build & reverse proxy |

---

## Chapter 5: Implementation

### 5.1 Application Modules and Pages
All frontend routes are wired in `client/src/App.tsx` with error boundaries and role-protected routes:
1. **Home Page (`HomePage.tsx`):** Features the golden-sunrise Hampi hero banner (`“Preserving Our Past, Inspiring Our Future.”`), instant hero search, live database KPI strip, 12-category grid, featured monuments, living traditions, embedded Leaflet map preview, recently added items, featured narratives, community contribution CTA, and newsletter subscription backed by `POST /api/newsletter`.
2. **Heritage Discovery (`DiscoveryPage.tsx`):** Supports keyword search, category/state/period/type filters, popularity/recency/view/alphabetical sorting, grid/list view toggles, and pagination.
3. **Heritage Details (`HeritageDetailPage.tsx`):** Renders hero banner, UNESCO badge, action strip (bookmark, share, AI summarize), narrative sections (overview, historical background, cultural significance, architecture), chronological timeline, linked archival media, embedded Leaflet map, references, related sites, and an authenticated correction/feedback form.
4. **Interactive Map (`MapPage.tsx`):** Displays all geo-tagged records from `/api/heritage/map` with category-colored SVG pins, legend chips, state/category dropdowns, search sidebar, and click-to-focus popups linking directly to detail pages.
5. **Digital Heritage Archive (`ArchivePage.tsx`):** Supports filtering across 10 resource types (photographs, documents, manuscripts, audio, folk songs, oral histories, videos, artwork, maps, research papers), preview modal supporting image/PDF/audio/video players, licensing metadata, tracked downloads, and authenticated uploads.
6. **Cultural Stories & Traditions (`StoriesPage.tsx`):** Filterable intangible heritage showcase with full-article reader modal.
7. **Global Search (`SearchPage.tsx`):** Cross-entity search querying monuments, stories, festivals, and archives simultaneously with matched-term highlighting, scope tabs, recent user searches, and empty-state suggestions.
8. **Contribution Portal (`ContributePage.tsx`):** Validated submission form supporting multi-file uploads, optional GPS coordinates, historical references, and automatic `PENDING` queue submission.
9. **User Dashboard (`DashboardPage.tsx`):** Tabbed personal hub showing KPI counts, saved bookmarks, contribution history with editor notes, recently viewed sites, read/unread notifications, and editable profile settings.
10. **Admin Console (`AdminDashboard.tsx`):** Dedicated dark-navy sidebar workspace with 8 modules — Overview, Heritage CRUD, Contributions Queue (approve/auto-publish, request edits, reject), Archive Moderation, Stories & Festivals, User Management (role/suspend controls), Recharts Analytics (bar, pie, line charts), and System Settings (DB, storage, AI, OAuth, SMTP diagnostics).

### 5.2 REST API Architecture

**Table 5.1: REST API Endpoint Groups (`server/src/routes/`)**

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| Health & Misc | `/api` | `GET /health`, `GET /languages`, `POST /newsletter`, `POST /uploads`, `GET/PATCH /notifications`, `GET /user/recent-views` |
| Authentication | `/api/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /profile`, `POST /forgot-password`, `POST /reset-password`, `GET /oauth-status` |
| Heritage | `/api/heritage` | `GET /meta`, `GET /map`, `GET /`, `GET /:idOrSlug`, `POST /`, `PUT /:id`, `DELETE /:id`, `POST /:id/reviews` |
| Archive | `/api/archive` | `GET /`, `GET /:idOrSlug`, `POST /`, `POST /:id/download`, `PATCH /:id/status`, `DELETE /:id` |
| Stories | `/api/stories` | `GET /`, `GET /:idOrSlug`, `POST /`, `DELETE /:id` |
| Contributions | `/api/contributions` | `POST /`, `GET /my`, `GET /admin/all`, `PATCH /:id/review` |
| Bookmarks | `/api/bookmarks` | `GET /`, `POST /`, `DELETE /:id` |
| Search | `/api/search` | `GET /`, `GET /suggestions`, `GET /recent` |
| AI Assistant | `/api/ai` | `GET /status`, `POST /chat`, `POST /summarize` |
| Admin (`ADMIN` only) | `/api/admin` | `GET /dashboard`, `GET/PATCH /contributions/:id`, `GET/PATCH /users/:id`, `GET /analytics`, `GET/PATCH /settings/:key`, `GET/PATCH /reviews/:id` |

**Table 5.2: Seeded Demonstration Dataset (`server/src/seed.ts`)**

| Entity | Count | Highlights (Marked `isDemoData: true`) |
| :--- | :---: | :--- |
| Heritage Categories | 12 | Monuments, Temples, Museums, Arts/Crafts, Folk Music, Dance, Festivals, Food, Documents, Manuscripts, Oral Histories, Traditions |
| Heritage Items | 16 | Hampi, Mysore Palace, Brihadeeswarar Temple, Ajanta & Ellora Caves, Taj Mahal, Jaipur City Palace, Konark, Sanchi Stupa, Yakshagana, Mattancherry Palace, Saraswathi Mahal Library, Pattadakal, Rani ki Vav, Victoria Memorial, Channapatna & Bidriware |
| Cultural Stories | 10 | Includes 5 festivals (Mysuru Dasara, Onam, Pongal, Pushkar Fair, Durga Puja) + Tala-Maddale, Kathakali, Baul Music, Udupi Cuisine, Ilkal/Kasuti Handloom |
| Archive Resources | 10 | Manuscripts, survey photos, plates, oral history docs, maps, research notes, folk song & audio logs |
| Languages | 3 | English (`en`), Kannada (`kn`), Hindi (`hi`) with reviewed sample translations |
| Demo Accounts | 3 | Admin (`admin@dharohar.org`), Contributor (`contributor@dharohar.org`), User (`user@dharohar.org`) |

### 5.3 AI Heritage Assistant (Groq Integration & Grounding)
Implemented in `server/src/services/aiService.ts` and exposed via the floating **Dharohar AI Guide** widget (`HeritageAssistantWidget.tsx`):
- **Backend-Only API Key:** `GROQ_API_KEY` resides exclusively inside `server/.env` and is never shipped to the browser bundle.
- **Active Model & Fallback Chain:** Uses Groq's OpenAI-compatible chat completions endpoint with **`openai/gpt-oss-120b`** as the primary model and automatic fallback to `openai/gpt-oss-20b` and `qwen/qwen3.8-27b`, plus optional Gemini fallback and deterministic local archive fallback when offline or unconfigured.
- **Retrieval-Augmented Grounding:** Before calling the LLM, the backend searches published `HeritageItem`, `CulturalStory`, and `ArchiveResource` tables for relevant records and injects them into the system prompt with strict rules prohibiting fabricated dates or citations.
- **Transparency & Verification Badges:** Replies explicitly display *Verified Archive Grounded* vs *Needs Verification*, attach clickable source links to internal pages, include clear disclaimers, and persist conversations in `AIConversation` / `AIMessage`.
- **Greeting Handling & Summarization:** Conversational greetings (`"hi"`, `"hello"`, `"namaste"`) receive friendly welcoming prompts, while `POST /api/ai/summarize` generates concise 3-sentence historical summaries directly on Heritage Detail pages.

### 5.4 Security and Role-Based Access Control
- **Password Hashing:** `bcryptjs` with 12 salt rounds; SHA-256 hashed single-use password reset tokens expiring in 1 hour.
- **Strict Role Integrity:** Public registration (`POST /api/auth/register`) and profile updates (`PUT /api/auth/profile`) strip/ignore any supplied `role` field to prevent privilege escalation.
- **Contribution Workflow Enforcement:** `POST /api/contributions` unconditionally forces `status: 'PENDING'`. Only `ADMIN` users can approve entries via `/api/admin/contributions/:id`.
- **Upload Safety:** Multer checks both MIME type and file extension (blocking `.exe`, scripts, etc.) and enforces `MAX_UPLOAD_SIZE_MB`.
- **HTTP Protection:** Helmet headers, CORS origin allowlisting, Express rate limiters (general, auth, and AI buckets), and Prisma parameterized queries eliminating SQL injection.

**Table 5.3: Role-Based Access Control (RBAC) Matrix**

| Capability | Visitor | User | Contributor | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Browse sites, map, archive, stories & search | ✓ | ✓ | ✓ | ✓ |
| Query AI Heritage Guide & summarize text | ✓ | ✓ | ✓ | ✓ |
| Register, login, profile & bookmarks | — | ✓ | ✓ | ✓ |
| Submit heritage contributions & corrections | — | ✓ (`PENDING`) | ✓ (`PENDING`) | ✓ (Direct Publish) |
| Manage heritage CRUD, approve queue, users & analytics | — | — | — | ✓ |

### 5.5 Multilingual Support and Design System
The visual system draws inspiration from modern national museums and digital archives using **Deep Navy (`#0F1C2E`)**, **Warm Ivory (`#F9F6EE`)**, **Heritage Gold (`#B88224`)**, **Terracotta (`#B85633`)**, and **Muted Sage (`#50745D`)**. Typography pairs *Playfair Display / Cormorant Garamond* headings with *Inter*, *Noto Sans Kannada*, and *Noto Sans Devanagari* body fonts. Both **Light** and **Dark** themes persist in `localStorage`, and UI dictionaries under `client/src/locales/` (`en.ts`, `kn.ts`, `hi.ts`) provide seamless switching alongside database-backed reviewed translations. Eight bespoke, watermark-free heritage photographs are bundled under `client/public/images/` (`hero-hampi.jpg`, `mysore-palace.jpg`, `temple-architecture.jpg`, `ancient-manuscript.jpg`, `jaipur-palace.jpg`, `rock-caves.jpg`, `yakshagana-art.jpg`, `taj-mahal.jpg`).

### 5.6 Implementation Screenshots Guide
*(Replace the legacy template screenshots in your final printed submission with fresh captures from `http://localhost:5173`:)*
- **Figure 5.1:** Home Page (`/`), Hero banner, live stats, and category grid.
- **Figure 5.2:** Heritage Discovery (`/discover`) with active filters and grid/list views.
- **Figure 5.3:** Heritage Detail page (`/heritage/hampi-group-of-monuments`) showing timeline, map, and AI Summary.
- **Figure 5.4:** Interactive Leaflet Map (`/map`) showing category-colored markers across India.
- **Figure 5.5:** Digital Heritage Archive (`/archive`) with preview modal.
- **Figure 5.6:** Community Contribution Form (`/contribute`).
- **Figure 5.7:** Dharohar AI Guide widget responding to `"Tell me about Hampi"` via Groq `openai/gpt-oss-120b`.

### 5.7 Tools and Technologies
All implementation tools align directly with Table 4.2. Source code is separated cleanly into `/client`, `/server`, `/prisma`, and `/docs`. Production builds execute via `npm run build` (`tsc` for Express backend; `tsc -b && vite build` for React frontend with optimized vendor, motion, map, and charts chunks).

---

## Chapter 6: Testing, Results, and Feedback

### 6.1 Testing Strategy and Automated Test Results
Verification combined **TypeScript compilation checks**, **production bundle builds**, **automated end-to-end API/RBAC/security suites**, **proxy/media/upload security tests**, **live Groq LLM verification**, and **visual spot-checking** of generated editorial photography.

**Table 6.2: Summary of Automated Verification Suites**

| Verification Suite | Checks Run | Passed | Failed |
| :--- | :---: | :---: | :---: |
| Server TypeScript Typecheck & Build (`tsc`) | 1 | 1 | 0 |
| Client TypeScript Typecheck & Vite Build (`tsc -b && vite build`) | 1 | 1 | 0 |
| End-to-End API, RBAC, Contribution, AI & Secret-Leak Suite | 26 | 26 | 0 |
| Vite Proxy, Media Assets, Upload Security & Password Reset Suite | 15 | 15 | 0 |
| Live Groq API Tests (`"hi"` & `"Tell me about Hampi"`) | 2 | 2 | 0 |
| **Total Verified Checks** | **45** | **45** | **0** |

### 6.2 Functional and Security Test Cases

**Table 6.1: Test Cases for the Dharohar Digital Heritage Portal**

| No. | Test Case | Expected Result | Status |
| :---: | :--- | :--- | :---: |
| 1 | `GET /api/health` & Vite proxy check | HTTP `200 OK`, SQLite DB connected | Pass |
| 2 | `GET /api/heritage/meta` | Returns 12 categories, 16 items & live DB stats | Pass |
| 3 | Filter `/discover` by category (`historical-monuments`) | Returns matching records only | Pass |
| 4 | Fetch `/heritage/hampi-group-of-monuments?lang=kn` | Returns reviewed Kannada title (`ಹಂಪಿ…`) | Pass |
| 5 | `GET /api/heritage/map` | Returns 16 sites with valid GPS coordinates | Pass |
| 6 | `GET /api/archive` & `GET /api/stories?type=FESTIVAL` | Returns 10 archive items & 5 festivals | Pass |
| 7 | `GET /api/search?q=Hampi` | Cross-entity matches with highlighting | Pass |
| 8 | `POST /api/ai/chat` (`"hi"` and `"Tell me about Hampi"`) | Live Groq (`openai/gpt-oss-120b`) reply grounded in DB with 2 linked sources | Pass |
| 9 | `POST /api/ai/summarize` | Concise summary returned | Pass |
| 10 | `POST /api/newsletter` | Subscribes email (`201 Created`) | Pass |
| 11 | Unauthenticated `GET /api/admin/dashboard` & `/api/bookmarks` | Rejected with `401 Unauthorized` | Pass |
| 12 | Register with spoofed `role: "ADMIN"` | Spoofed role ignored; created as `USER` | Pass |
| 13 | `USER` accessing `GET /api/admin/dashboard` | Blocked with `403 Forbidden` | Pass |
| 14 | Bookmark add → list → delete cycle | Persists & removes cleanly in DB | Pass |
| 15 | User submits contribution with spoofed `status: "APPROVED"` | Forced to `PENDING` status | Pass |
| 16 | Admin approves contribution via `PATCH /api/admin/contributions/:id` | Auto-publishes `HeritageItem`, upgrades user role & delivers notification | Pass |
| 17 | Upload disallowed `.exe` file to `POST /api/uploads` | Rejected with `400 Bad Request` | Pass |
| 18 | Upload valid `.png` & fetch via `/uploads` proxy | Saved safely & returned `200 OK` | Pass |
| 19 | `POST /api/auth/forgot-password` | Issues hashed single-use reset token | Pass |
| 20 | Frontend bundle scan (`client/dist/assets`) | Zero occurrences of `GROQ_API_KEY`, `GEMINI_API_KEY`, `JWT_SECRET`, or service keys across 6 bundles | Pass |

### 6.3 Feedback from Stakeholders
- **Local Communities:** The portal helps preserve local traditions, culture, and historical stories for future generations through moderated contributions.
- **Students and Teachers:** Provides an accessible, multilingual educational reference enhanced by timelines, citations, and instant AI-guided summaries.
- **Tourists and Visitors:** Delivers clear historical details, photographs, and interactive Leaflet map markers for planning cultural visits.
- **Temple and Heritage Authorities:** Offers a trustworthy digital channel where verified histories, architecture, and annual festivals are curated before public release.

### 6.4 Limitations
- Initial community content grows gradually until local custodians and students submit additional regional entries (e.g., Kudroli Temple and neighboring coastal shrines).
- Editorial verification by administrators may create review queues during high-volume submission drives.
- Live Groq AI responses, OpenStreetMap tiles, and external cloud storage require active internet connectivity (though local archive fallback keeps core browsing and grounded Q&A usable).
- Currently supports English, Kannada, and Hindi; regional coastal languages such as Tulu and Konkani require curated human translation review.
- High-definition audio, video, and future 3D models increase cloud storage and bandwidth requirements.

### 6.5 Output Screenshots Guide
Attach exported browser screenshots from the live running portal (`http://localhost:5173`):
- **Figure 6.1:** Global Search Results (`http://localhost:5173/search?q=Hampi`)
- **Figure 6.2:** User Dashboard (`http://localhost:5173/dashboard`) showing Bookmarks, Contributions, and Notifications
- **Figure 6.3:** Admin Console (`http://localhost:5173/admin`) showing Overview KPIs, Contribution Queue, and Recharts Analytics

---

## Chapter 7: Outcome and Impact

The **Dharohar** platform delivers tangible educational, cultural, and technological outcomes:
- **Permanent Digital Preservation:** Consolidates monuments, temples, manuscripts, photographs, festivals, and oral traditions into a structured relational archive protected by clear attribution and licensing.
- **Reliable Public Access:** Students, tourists, and researchers gain instant, mobile-responsive access to verified heritage records in English, Kannada, and Hindi.
- **Responsible AI Assistance:** Demonstrates how modern LLMs (**Groq `openai/gpt-oss-120b`**) can assist heritage discovery safely through retrieval grounding, source citations, and explicit verification labeling.
- **Active Community Stewardship:** Empowers elders, students, and local organizations to participate in cultural preservation without compromising editorial trustworthiness.
- **Tourism and Cultural Pride:** Interactive Leaflet maps and rich visual storytelling encourage informed cultural tourism and help younger generations connect with regional identity.
- **Scalable Architecture:** Standardized PostgreSQL + Docker packaging allows effortless expansion from coastal Karnataka to all Indian states and international cultural collections.

---

## Chapter 8: Conclusion and Future Work

### 8.1 Conclusion
Local and national cultural heritage defines who we are, yet fragile records and fading oral memories demand modern digital stewardship. This project successfully designed, developed, tested, and verified **Dharohar — Digital Heritage Preservation and Cultural Information Portal**, a complete full-stack web application combining **React, TypeScript, Tailwind CSS, Express.js, Prisma ORM, PostgreSQL/SQLite, Leaflet.js + OpenStreetMap, Supabase Storage, and Groq AI (`openai/gpt-oss-120b`)**.

The implemented system goes far beyond a static prototype: it delivers live database CRUD, global cross-entity search, an interactive heritage atlas, multi-format digital archiving, multilingual localization (`English`, `Kannada`, `Hindi`), light/dark theming, secure JWT authentication with four-tier RBAC, moderated community contributions with auto-publishing and notifications, real-time Recharts analytics, and a grounded AI heritage assistant. All 45 automated and live verification checks passed without errors. The field visit to Kudroli Shree Gokarnanatha Temple reinforced both the societal value and immediate practical need for this portal.

### 8.2 Future Work
1. **Expand Regional & Coastal Documentation:** Onboard verified records for Kudroli Shree Gokarnanatha Temple and additional temples, folk arts (Bhoota Kola, Kambala), and heritage towns across Dakshina Kannada and Karnataka.
2. **Additional Indian Languages:** Add curated, editor-reviewed UI and content translations for **Tulu**, **Konkani**, **Tamil**, **Telugu**, and **Malayalam**.
3. **Mobile Applications & Offline Access:** Package dedicated Android/iOS apps (or Progressive Web App offline caching) for field researchers and tourists in low-connectivity zones.
4. **3D Photogrammetry & Virtual Tours:** Integrate WebGL / AR walkthroughs of historic temple sanctums and sculptural reliefs.
5. **Semantic Vector Search (RAG):** Enhance the Groq AI pipeline with PostgreSQL `pgvector` embeddings for deeper multilingual retrieval across large digitized manuscript corpora.
6. **Public Heritage APIs & Institutional Integration:** Enable interoperability with libraries, museums, and university history departments using standardized metadata schemas (Dublin Core).

---

## Bibliography

1. UNESCO, “Charter on the Preservation of the Digital Heritage,” adopted by the General Conference of UNESCO at its 32nd session, Paris, 17 October 2003.
2. National Library of Australia, “Guidelines for the Preservation of Digital Heritage,” prepared for UNESCO Information Society Division, document CI-2003/WS/3, March 2003.
3. UNESCO, “Convention for the Safeguarding of the Intangible Cultural Heritage,” Paris, 2003.
4. European Commission, “The Europeana platform.” [Online]. Available: https://digitalstrategy.ec.europa.eu/en/policies/europeana (accessed December 2026).
5. Ministry of Culture, Government of India, “Indian Culture Portal.” [Online]. Available: https://indianculture.gov.in (accessed December 2026).
6. Press Information Bureau, Government of India, “The Indian Culture Portal promotes and showcases both tangible and intangible cultural heritage of India,” press release, 19 September 2020. [Online]. Available: https://pib.gov.in/PressReleasePage.aspx?PRID=1656691
7. Google, “Google Arts & Culture.” [Online]. Available: https://artsandculture.google.com (accessed December 2026).
8. United Nations, “Transforming our world: the 2030 Agenda for Sustainable Development,” resolution A/RES/70/1, 2015.
9. Meta / React Team, “React 18 Documentation.” [Online]. Available: https://react.dev
10. Prisma Data, Inc., “Prisma ORM Documentation.” [Online]. Available: https://www.prisma.io/docs
11. Groq, Inc., “GroqCloud OpenAI-Compatible API Documentation.” [Online]. Available: https://console.groq.com/docs
12. OpenStreetMap & Leaflet, “Leaflet — An Open-Source JavaScript Library for Mobile-Friendly Interactive Maps.” [Online]. Available: https://leafletjs.com
13. Archaeological Survey of India (ASI) & UNESCO World Heritage Centre, “World Heritage List — India.” [Online]. Available: https://whc.unesco.org/en/statesparties/in

---

## Appendix A: Evidence of Community / Societal Outreach

Our team visited **Kudroli Shree Gokarnanatha Temple, Mangaluru**, on **22 November 2026** as part of the community project. The visit helped us understand local architectural heritage, festival traditions, and practical requirements for collecting and verifying community-submitted information. A permission / No Objection letter for the visit was received.

- **Figure A.1:** *Kudroli Shree Gokarnanatha Temple, Mangaluru (GPS Camera: Lat 12.875965°, Long 74.831791°, 22/11/2026 12:00 PM IST — paste original photo from PDF page 28).*
- **Figure A.2:** *Team members during the field visit (GPS Camera: Lat 12.876033°, Long 74.831726°, 22/11/2026 02:06 PM IST — paste original photo from PDF page 28).*

---

## Appendix B: Community / Societal Project Rubrics

### CIE Rubric — Continuous Internal Evaluation (Total: 50 Marks)

| Criterion | Weight | Excellent (Full Marks) | Good | Fair | Needs Improvement |
| :--- | :---: | :--- | :--- | :--- | :--- |
| Problem identification & relevance to society/environment | 8 | Clearly identified with strong evidence & well-defined scope | Relevant with clear scope & adequate evidence | Defined but weak justification | Unclear or not relevant |
| Formation of problem statement; engineering approach, innovation & feasibility | 10 | Precise statement; sound, innovative, feasible approach | Adequate statement; feasible with minor gaps | Partial statement; marginal feasibility | Missing or infeasible |
| Interaction with stakeholders; data collection, analysis & interpretation | 8 | Thorough engagement; comprehensive data & well-interpreted analysis | Good engagement; adequate data & analysis | Limited engagement; incomplete data | Little/no contact or data |
| Project documentation; clarity, organization & problem-solving demonstrated | 10 | Complete, well-organized, analytical & strong problem-solving | Complete & clear with some analysis | Basic with omissions | Missing/poorly organized |
| Communication & presentation skills | 6 | Confident, structured, answers queries fully; effective visuals | Clear & satisfactory | Acceptable but lacks clarity | Poor or absent |
| Contribution & benefit to society (impact, sustainability) | 8 | Clear, demonstrable benefit & realistic sustainability path | Plausible benefit; considered sustainability | Limited/unclear benefit | No evident benefit |

*Minimum CIE pass requirement: 20/50 to be eligible for SEE.*

### SEE Rubric — Semester End Examination (100 Marks; Scaled to 50)

| Criterion | Weight | Excellent (Full Marks) | Good | Fair | Needs Improvement |
| :--- | :---: | :--- | :--- | :--- | :--- |
| Problem identification & relevance to society/environment | 16 | Clearly articulated with strong evidence & context | Clear with reasonable evidence | Weak evidence/context | Poorly defined/irrelevant |
| Formation of problem statement; engineering approach, innovation & feasibility | 20 | Precise; demonstrates engineering depth, novelty & feasibility | Technically sound with minor limitations | Basic; limited depth | No viable approach |
| Interaction with stakeholders; data collection, analysis & interpretation | 16 | Excellent engagement; rigorous data & insightful analysis | Good engagement & acceptable analysis | Superficial collection | Inadequate/no data |
| Project documentation; clarity, technical rigor & problem-solving | 20 | Comprehensive, technically rigorous & systematic | Complete with minor gaps | Lacks technical depth | Missing key elements |
| Communication, presentation & viva-voce responses | 12 | Presents expertly & answers all queries accurately | Satisfactory answers to most queries | Fails some technical questions | Unable to defend work |
| Contribution & benefit to society; impact assessment & sustainability | 16 | Clear, evidence-based impact & scaling recommendations | Reasonable impact & sustainability discussion | Limited evaluation | No coherent assessment |

*SEE pass rule: Minimum 35/100 in SEE. Final pass: CIE (out of 50) + SEE (scaled to 50) ≥ 40.*

---

## Appendix C: Stakeholder Feedback Form

- **Project Title:** Digital Heritage Preservation and Cultural Information Portal
- **Name of Stakeholder:** Sanchita
- **Organization:** Student
- **Rating Scale:** `5` – Excellent | `4` – Very Good | `3` – Good | `2` – Satisfactory | `1` – Needs Improvement

| Feedback Question | Rating |
| :--- | :---: |
| Have the students used appropriate tools and technologies to develop the proposed solution? *(ಪ್ರಸ್ತಾಪಿತ ಪರಿಹಾರವನ್ನು ಅಭಿವೃದ್ಧಿಪಡಿಸಲು ವಿದ್ಯಾರ್ಥಿಗಳು ಸೂಕ್ತವಾದ ಉಪಕರಣಗಳು ಮತ್ತು ತಂತ್ರಜ್ಞಾನಗಳನ್ನು ಬಳಸಿದ್ದಾರೆಯೇ?)* | **5 / 5** |
| Is the developed solution easy to use and understand? *(ಅಭಿವೃದ್ಧಿಪಡಿಸಿದ ಪರಿಹಾರವನ್ನು ಬಳಸಲು ಮತ್ತು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಸುಲಭವಾಗಿದೆಯೇ?)* | **4 / 5** |
| Does the solution effectively address the identified community problem? *(ಈ ಪರಿಹಾರವು ಗುರುತಿಸಲಾದ ಸಮುದಾಯದ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಣಾಮಕಾರಿಯಾಗಿ ಪರಿಹರಿಸುತ್ತದೆಯೇ?)* | **5 / 5** |
| Have the students understood the needs and challenges faced by the community? *(ವಿದ್ಯಾರ್ಥಿಗಳು ಸಮುದಾಯವು ಎದುರಿಸುತ್ತಿರುವ ಅಗತ್ಯತೆಗಳು ಮತ್ತು ಸವಾಲುಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದಾರೆಯೇ?)* | **5 / 5** |
| Do you think the project will be useful in improving the quality of life of the community? *(ಈ ಯೋಜನೆಯು ಸಮುದಾಯದ ಜನರ ಜೀವನಮಟ್ಟವನ್ನು ಸುಧಾರಿಸಲು ಉಪಯುಕ್ತವಾಗಲಿದೆ ಎಂದು ನೀವು ಭಾವಿಸುತ್ತೀರಾ?)* | **4 / 5** |

**Average Stakeholder Rating:** **4.6 / 5.0 (92%)**
**Stakeholder Signature with Date:** ______________________________

---

## Appendix D: SDG Mapping

- **Project Title:** Digital Heritage Preservation and Cultural Information Portal (*Dharohar*)
- **Guide Name:** Dr. Sujatha M
- **Primary UN SDGs Mapped:**
  - **SDG 11 — Sustainable Cities and Communities** *(Target 11.4)*
  - **SDG 4 — Quality Education** *(Target 4.7)*
  - **SDG 9 — Industry, Innovation and Infrastructure** *(Target 9.c)*

### Introduction
Adopted by the United Nations in 2015 [8], the 17 Sustainable Development Goals provide a shared blueprint for inclusive education, sustainable communities, innovation, and cultural preservation. **Dharohar** directly supports these targets by digitizing, verifying, and sharing local and national cultural heritage through open, accessible web and AI technologies.

### Contribution to SDG 11: Sustainable Cities and Communities (Target 11.4)
Target 11.4 calls for strengthening efforts to protect and safeguard the world's cultural and natural heritage. Dharohar preserves monuments, temples, stepwells, manuscripts, festivals, and oral traditions in a normalized digital database with real GPS coordinates (`Leaflet.js`), licensing metadata, and moderated community contributions so local custodians directly participate in safeguarding their heritage.

### Contribution to SDG 4: Quality Education (Target 4.7)
Target 4.7 promotes education that helps learners appreciate cultural diversity and culture's contribution to sustainable development. Dharohar provides free, structured, source-cited historical timelines, archival documents, and multilingual access (**English, Kannada, and Hindi**) enhanced by a grounded Groq AI guide and automated summaries for students, teachers, and researchers.

### Contribution to SDG 9: Industry, Innovation and Infrastructure (Target 9.c)
By combining modern full-stack web architecture (`React`, `Express`, `PostgreSQL`, `Prisma`), Docker containerization, open-source mapping (`OpenStreetMap`), cloud/local storage abstraction, and responsible grounded AI (`Groq`), the project builds resilient, extensible digital cultural infrastructure adaptable to communities worldwide.
