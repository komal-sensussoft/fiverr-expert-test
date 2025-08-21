# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/94b52f1d-10a5-4e88-9a9c-5c12cf45d83a

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/94b52f1d-10a5-4e88-9a9c-5c12cf45d83a) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (Database & Edge Functions)
- Resend (Email Service)
- OpenAI (AI-generated emails)
- Zustand (State Management)

## 🐛 Original Bugs Found & Fixed

This project had several critical bugs in the original codebase that were identified and resolved:

### 1. ✅ **Duplicate API Calls Bug**
- **Original Problem**: The `send-confirmation` edge function was called twice in the same form submission
- **Code Location**: `LeadCaptureForm.tsx` lines 30-65 (had identical try-catch blocks)
- **Symptom**: Network tab showed 2 API calls for every form submission
- **Root Cause**: Copy-paste error creating duplicate code blocks
- **Impact**: Unnecessary server load, potential double email sends

### 2. ✅ **State Management Conflict Bug**
- **Original Problem**: Local `submitted` state and global `useLeadStore` conflicted
- **Code Location**: `LeadCaptureForm.tsx` vs `LeadCapturePage.tsx` state management
- **Symptom**: Form submission succeeded but success screen never appeared
- **Root Cause**: Form updated local state, but page checked global state
- **Impact**: Users never saw success confirmation, poor UX

### 3. ✅ **Broken Lead Counter Bug**
- **Original Problem**: Success screen always showed "You're #0 in this session"
- **Code Location**: `LeadCaptureForm.tsx` lines 15-17 (unused leads array)
- **Symptom**: Counter permanently displayed 0 regardless of submissions
- **Root Cause**: Local leads array declared but never updated
- **Impact**: Misleading user feedback, broken session tracking

### 4. ✅ **Duplicate Success Components Bug**
- **Original Problem**: Two different success screens existed in parallel
- **Code Location**: `LeadCaptureForm.tsx` and `SuccessMessage.tsx`
- **Symptom**: Inconsistent success UI, confusion about which screen appears when
- **Root Cause**: Duplicate implementation without proper routing
- **Impact**: Inconsistent user experience, confusing interface

### 5. ✅ **Partial Failure Misreporting Bug**
- **Original Problem**: If email sending failed, user saw "Submission Error" even when lead was saved
- **Code Location**: Edge function error handling
- **Symptom**: Database save succeeded but email failed = user sees error
- **Root Cause**: All-or-nothing error handling approach
- **Impact**: Users thought their data wasn't saved when it actually was

### 6. ✅ **No Duplicate Email Prevention**
- **Original Problem**: Same email could be submitted multiple times without validation
- **Code Location**: No duplicate checking logic existed
- **Symptom**: Database contained multiple entries for same email
- **Root Cause**: Missing business logic and database constraints
- **Impact**: Data integrity issues, skewed analytics

### 7. ✅ **No Loading State Feedback**
- **Original Problem**: Form provided no visual feedback during submission
- **Code Location**: Submit button had no loading states
- **Symptom**: Users could click multiple times, unclear if form was working
- **Root Cause**: Missing loading state management
- **Impact**: Multiple submissions, poor user experience

### 8. ✅ **Poor Error Recovery**
- **Original Problem**: Errors were handled with basic console.log and alert()
- **Code Location**: Catch blocks throughout the form
- **Symptom**: Users saw generic browser alerts for errors
- **Root Cause**: No toast notification system implemented
- **Impact**: Poor error communication, unprofessional UX

### 9. ✅ **OpenAI Array Index Bug**
- **Original Problem**: Edge function used `choices[1]` instead of `choices[0]`
- **Code Location**: `send-confirmation/index.ts` line 45
- **Symptom**: AI-generated emails always fell back to default template
- **Root Cause**: Incorrect array indexing (arrays start at 0, not 1)
- **Impact**: AI personalization never worked, wasted OpenAI API calls

### 10. ✅ **Mixed Responsibilities Architecture**
- **Original Problem**: Edge function handled both database operations AND email sending
- **Code Location**: All business logic in edge function
- **Symptom**: Slower response times, complex error handling
- **Root Cause**: Poor separation of concerns
- **Impact**: Difficult to debug, tightly coupled architecture

## 🚀 Current Features

- **Lead Capture Form**: Name, email, and industry selection
- **Real-time Validation**: Client-side form validation with error messages
- **Loading States**: Visual feedback during submission with disabled controls
- **Toast Notifications**: Success/error messages with different variants
- **Duplicate Prevention**: Database and application-level email duplicate checking
- **Global State Management**: Zustand store for session lead tracking
- **Success Screen**: Comprehensive success message with lead counter
- **Email Integration**: Automated confirmation emails via Resend
- **AI-Powered Emails**: Personalized email content using OpenAI
- **Database Storage**: Leads stored in Supabase with proper indexing
- **Error Recovery**: Graceful handling of partial failures
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS

## 📊 Database Schema

### Leads Table
```sql
CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT 'Other',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_email UNIQUE (email)
);
```

## 🔧 Environment Variables

For Supabase Edge Functions:
- `RESEND_API_KEY`: Your Resend API key for email delivery
- `SUPABASE_URL`: Your Supabase project URL  
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key for database access
- `OPENAI_API_KEY`: OpenAI API key for AI-generated emails (optional)

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/94b52f1d-10a5-4e88-9a9c-5c12cf45d83a) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
