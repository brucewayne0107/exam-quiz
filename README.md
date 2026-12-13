# exam-quiz — 手机刷题

打开 <https://brucewayne0107.github.io/exam-quiz/>，选书、按章节 / 没做过的 / 错题本 / 随机刷选择题，答完看解析。进度默认存在本机浏览器（可导出 / 导入）；开通了账户的人登录后，进度存到云端，换设备也在。

- 题库：`data/*.bin`（gzip + 简单加扰，挡爬虫），由私有项目「知识卡片」的 `WIP/pages/export_quiz.py` 从书里导出，**不要手改**。
- 图解：`data/viz.json` 列出有图解的书，`data/<书>.viz.bin`（同样 gzip + 加扰）是 {题号: 图解}，由 `viz.js` 画成卡片（判断路径 / 时间线 / 计算 / 拆分 / 对比 / 分录 / 公式 + 要背）。四本书（TCP、AUD、FAR、REG）都有。源文件和生成脚本在私有项目文件 `tcp-viz/`，**不要手改 bin**。
- 许可：题目与解析 `data/` 按 CC BY-SA 4.0（见 `data/LICENSE.md`）；网页代码按 AGPL-3.0（见 `LICENSE`）。

## 云端存进度（只给少数账户）

用 [Supabase](https://supabase.com) 免费版：账户由作者在后台手动建，**关闭公开注册**，所以别人打不开登录。密码只存在 Supabase（加盐哈希），不在网页代码或这个 repo 里。没登录的人照常做题，进度只存本机。

一次性设置：
1. 在 Supabase 建一个项目（免费版；地区选离用户近的）。
2. SQL Editor → 粘贴 `supabase/setup.sql` 整段 → Run（建 `progress` 表，开 RLS：每人只能读写自己那一行）。
3. Authentication → Sign In / Providers → 关掉 **Allow new users to sign up**。
4. Project Settings → API Keys：把 Project URL 和 **publishable key**（或旧的 anon key）填进 `config.js`。**不要**填 secret / service_role key。（已设好：项目 `exam-quiz`，ref `sukpuxmpicjryzhnzkst`。）

加账户：Authentication → Users → Add user → Create new user，邮箱填 `名字@exam-quiz.local`（`config.js` 的 domain）+ 密码，勾 **Auto Confirm User**。登录时只输「名字」就行，会自动补上后缀；邮箱不用真能收信。把密码私下发给对方（微信 / 当面），对方登录后可以在「☁ 账户」面板里自己改密码。

忘了密码：在 SQL Editor 运行
`update auth.users set encrypted_password = crypt('新密码', gen_salt('bf')) where email = '对方邮箱';`

停用某人：Authentication → Users → 删除该用户（他的云端进度会一起删掉）。

注意：Supabase 免费项目连续 7 天没人用会暂停，暂停后登录 / 同步会失败（本机进度不受影响），在后台点 Restore 就好。
