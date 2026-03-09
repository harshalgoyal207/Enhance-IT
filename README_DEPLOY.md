# 🚀 Deploying "Enhance IT" to Vercel

Follow these steps to deploy your full-stack application to Vercel.

## 1. Prerequisites
- A **MongoDB Atlas** account (Vercel is serverless, so our local Mock DB won't work in production).
- A **Cloudinary** account.
- **Vercel CLI** installed (`npm i -g vercel`) or your project pushed to **GitHub**.

## 2. Environment Variables
You MUST add these in the Vercel Dashboard (**Project Settings > Environment Variables**):

| Key | Value | Description |
| :--- | :--- | :--- |
| `MONGODB_URI` | `mongodb+srv://...` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | `your_random_string` | Any long random string for security |
| `CLOUDINARY_CLOUD_NAME` | `...` | Your Cloudinary Cloud Name |
| `CLOUDINARY_API_KEY` | `...` | Your Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | `...` | Your Cloudinary API Secret |
| `HF_API_TOKEN` | `...` | (Optional) Your Hugging Face API Token |

## 3. Deployment Steps

### Option A: Using GitHub (Recommended)
1. Push your code to a GitHub repository.
2. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **"Add New" > "Project"**.
3. Import your repository.
4. **What to upload**:
   - `client/` (all folders inside)
   - `server/` (all folders inside)
   - `api/` (the new bridge folder)
   - `package.json` (at the root)
   - `vercel.json` (at the root)
   - `.gitignore` (at the root)
   - **Build Command**: `npm run build`
   - **Output Directory**: `client/dist`
5. Add the **Environment Variables** from the table above.
6. Click **Deploy**.

### Option B: Using Vercel CLI
1. Open terminal in the root folder.
2. Run `vercel`.
3. Follow the prompts (Select "Yes" for all defaults).
4. Add environment variables using `vercel env add <key> <value>`.
5. Run `vercel --prod` to deploy to production.

## 4. Why Mock DB won't work in Vercel
Vercel's backend runs as **Serverless Functions**. These functions are temporary and don't have a persistent hard drive. Our `mock_database.json` file would be deleted every few minutes. Using **MongoDB Atlas** ensures your users and history are saved permanently in the cloud.
