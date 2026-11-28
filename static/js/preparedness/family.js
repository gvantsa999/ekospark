// Family emergency plan. Data never leaves the browser (localStorage only).
(function () {
  const KEY = "ekospark.familyPlan";
  const SUPPLIES = ["სასმელი წყალი", "გრძელვადიანი საკვები", "პირველადი დახმარების ნაკრები", "აუცილებელი მედიკამენტები",
    "ფანარი და სათადარიგო ელემენტები", "პაუერბანკი", "დოკუმენტების ასლები", "თბილი ტანსაცმელი",
    "ჰიგიენის საშუალებები", "სასტვენი", "ნაღდი ფული", "საკვები და მედიკამენტები შინაური ცხოველისთვის"];
  const $ = (id) => document.getElementById(id);
  const membersBox = $("members");
  const suppliesBox = $("supplies");
  const status = $("status");
  const FIELDS = ["meet1", "meet2", "outContact", "commPlan", "notes"];

  function say(msg) { status.textContent = msg; setTimeout(() => (status.textContent = ""), 2500); }

  function addMember(m) {
    m = m || {};
    const row = document.createElement("div");
    row.className = "member-row";
    [["name", "სახელი", "text"], ["age", "ასაკი", "text"], ["phone", "ტელეფონი", "tel"], ["needs", "განსაკუთრებული საჭიროება", "text"]].forEach(([k, label, type]) => {
      const wrap = document.createElement("label");
      wrap.className = "field";
      const sp = document.createElement("span");
      sp.textContent = label;
      const inp = document.createElement("input");
      inp.type = type; inp.dataset.k = k; inp.maxLength = 80; inp.value = m[k] || "";
      wrap.append(sp, inp);
      row.appendChild(wrap);
    });
    const del = document.createElement("button");
    del.type = "button"; del.className = "tool-btn no-print"; del.textContent = "წაშლა";
    del.setAttribute("aria-label", "წევრის წაშლა");
    del.onclick = () => row.remove();
    row.appendChild(del);
    membersBox.appendChild(row);
  }

  SUPPLIES.forEach((s, i) => {
    const l = document.createElement("label");
    const c = document.createElement("input");
    c.type = "checkbox"; c.dataset.i = i;
    l.append(c, document.createTextNode(s));
    suppliesBox.appendChild(l);
  });

  function collect() {
    const out = { members: [], supplies: [] };
    membersBox.querySelectorAll(".member-row").forEach((r) => {
      const m = {};
      r.querySelectorAll("input").forEach((i) => (m[i.dataset.k] = i.value.trim()));
      out.members.push(m);
    });
    FIELDS.forEach((f) => (out[f] = $(f).value));
    suppliesBox.querySelectorAll("input").forEach((c) => out.supplies.push(c.checked));
    return out;
  }

  function apply(d) {
    membersBox.textContent = "";
    (d.members && d.members.length ? d.members : [{}]).forEach(addMember);
    FIELDS.forEach((f) => ($(f).value = d[f] || ""));
    suppliesBox.querySelectorAll("input").forEach((c, i) => (c.checked = !!(d.supplies || [])[i]));
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(collect())); say("შენახულია ✔"); }
    catch (e) { say("ბრაუზერში შენახვა ვერ მოხერხდა"); }
  }

  function toText(d) {
    const L = ["EKOSPARK · ოჯახის საგანგებო გეგმა", "", "ოჯახის წევრები:"];
    d.members.forEach((m) => L.push("- " + [m.name, m.age && "ასაკი: " + m.age, m.phone && "ტელ.: " + m.phone, m.needs && "საჭიროება: " + m.needs].filter(Boolean).join(", ")));
    L.push("", "პირველადი შეხვედრის ადგილი: " + d.meet1, "მეორადი შეხვედრის ადგილი: " + d.meet2,
      "კონტაქტი სხვა ქალაქში/უბანში: " + d.outContact, "კომუნიკაციის გეგმა: " + d.commPlan, "", "ნივთები:");
    SUPPLIES.forEach((s, i) => L.push((d.supplies[i] ? "[x] " : "[ ] ") + s));
    L.push("", "შენიშვნები: " + d.notes, "", "საგანგებო სიტუაციაში: 112");
    return L.join("\n");
  }

  $("addMember").onclick = () => addMember();
  $("saveFamily").onclick = save;
  $("printFamily").onclick = () => window.print();
  $("exportTxt").onclick = () => {
    const blob = new Blob([toText(collect())], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "ekospark-family-plan.txt";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("resetFamily").onclick = () => {
    if (!confirm("გსურს მთელი გეგმის წაშლა?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    apply({});
    say("გასუფთავდა");
  };

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  apply(saved);
})();
