# Admin setup (one time, about 10 minutes)

The admin page lives at **/admin** (for example `http://localhost:3000/admin`).
Photos and videos you add there show up in the **Designs** section of the site.
They are stored in a free Supabase project.

## 1. Create the Supabase project
1. Go to https://supabase.com, sign up, and click **New project**.
2. Name it `scotty-tattoos`, choose a database password (save it somewhere), pick the region closest to Nigeria (e.g. *West EU (London)*), and create it.

## 2. Set up the database and storage
1. Open `supabase/setup.sql` from this folder in a text editor.
2. On the line marked `-- CHANGE ME`, replace `CHANGE-ME@example.com` with the email Scotty will log in with.
3. In Supabase, open **SQL Editor**, click **New query**, paste the whole file and press **Run**. It should say "Success".

## 3. Create the admin login
1. In Supabase go to **Authentication > Users > Add user > Create new user**.
2. Use the same email as in step 2, choose a password, and tick **Auto confirm user**.
3. Go to **Authentication > Sign In / Providers > Email** and turn **off** "Allow new users to sign up", then save. (Only the email you listed can change the gallery anyway, this just keeps strangers out.)

## 4. Connect the website
1. In Supabase go to **Project Settings > API** (or **Data API**). Copy the **Project URL** and the **anon public** key.
2. In this project folder, create a file named `.env.local` containing:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=paste-the-anon-key-here
```

3. Stop `npm run dev` (Ctrl + C) and start it again.
4. Open `/admin`, log in, and add your first tattoo.

When you host the site (Vercel, Netlify, etc.), add the same two values as environment variables there.

## 5. Turn on the Team page (more admins)
1. In Supabase, open **SQL Editor > New query**, paste all of `supabase/team.sql`, and press **Run**. Everyone who can log in today becomes an **Owner**.
2. Go to **Authentication > Sign In / Providers > Email**. Keep **Allow new users to sign up** on, and turn **Confirm email** off. Then team members are signed straight in when they create their password. Supabase's built-in email only reaches a few addresses, so skipping the confirmation email avoids that limit.
3. Go to **Authentication > URL Configuration**. Set **Site URL** to your live address (for example `https://scotty-tattoos.vercel.app`), and under **Redirect URLs** add `https://scotty-tattoos.vercel.app/**` and `http://localhost:3000/**`. The "Forgot password" email links use these.

**Adding someone:** in `/admin`, open **Team**, enter their email, pick **Editor** (tattoos only) or **Owner** (everything), and click **Add to team**. Copy the message it shows and send it to them. They open `/admin`, tap **Create your password**, and use that same email. Only emails on the team can create a password.

**Forgot password:** the "Forgot password?" link emails a reset link. If the email doesn't arrive (Supabase's built-in email is limited), go to **Authentication > Users** in Supabase, delete that person's login, and they can tap **Create your password** again. Their place on the team stays. For reliable emails, add your own email sender under **Authentication > Emails > SMTP Settings** (Resend has a free plan).

## Notes
- Photos are shrunk automatically to load fast. Videos can be up to 50 MB; short clips of 5 to 20 seconds work best.
- Until the first piece is uploaded, the Designs section shows "New work coming soon".
- Newest uploads show first. Use the arrows in the admin to change the order.
