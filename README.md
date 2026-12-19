# The Ink Portfolio (Next.js + MongoDB)

```
app/
  layout.jsx            fonts, grain, root layout
  page.jsx              home: the pen portfolio
  say-hi/page.jsx       contact form  -> POST /api/messages
  admin/page.jsx        manage messages -> GET / PUT / DELETE
  api/messages/route.js          GET (list, admin)  POST (public)
  api/messages/[id]/route.js     GET  PUT  DELETE   (admin)
components/             Hero, About, Process, Work, Contact, Footer, PenLayer, ...
lib/mongodb.js          MongoDB connection (cached)   lib/inkEngine.js  pen + scroll engine
data/content.js         your projects, skills, steps
```

## Run
1. Make sure MongoDB is running (the same server Compass connects to).
2. `.env.local` (copy of `.env.example`): set `MONGODB_URI` (as shown at the top of Compass) and `ADMIN_KEY`.
3. `npm install` then `npm run dev` and open http://localhost:3000
4. Data is stored in database `ink_portfolio`, collection `messages`: open it in Compass.

## API
| Verb | URL | Who | What |
|---|---|---|---|
| POST | /api/messages | public | save a message `{name,email,message}` |
| GET | /api/messages?status=&q=&page=&limit= | admin | list |
| GET | /api/messages/:id | admin | one message |
| PUT | /api/messages/:id | admin | update `{name,email,message,status}` (any of them) |
| DELETE | /api/messages/:id | admin | delete |

Admin requests send the header `x-admin-key: <ADMIN_KEY>`.
