import os, sys, tempfile, json
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
with tempfile.TemporaryDirectory() as folder:
    os.environ["STUDENTPULSE_DB"] = str(Path(folder)/"test.db")
    os.environ["STUDENTPULSE_AI_DISABLED"] = "1"
    from backend import main, live_ai
    from fastapi import HTTPException
    token=main.account_database.set(Path(folder)/"workspace.db")
    main.initialize(main.Profile(name="Private Student",course="Computer Science",semester=1,role="python-developer",weekly_hours=2))
    task=live_ai.PlanTask(skill="sql",title="Practise joins",description="Where: local SQLite editor. Step 1: create two tables. Step 2: join rows. Example: students and courses.",criterion="Run a query and explain unmatched rows.")
    with patch.object(live_ai,"status",return_value={"configured":True}), patch.object(live_ai,"generate",return_value=(live_ai.PlanOutput(tasks=[task,task,task]),"test-model")) as generate:
        plan=main.generate_plan()
        assert plan["source"]=="gemini:test-model" and sum(t["minutes"] for t in plan["tasks"])==120
        assert "Private Student" not in json.dumps(generate.call_args.args[1])
        try: main.generate_plan(); raise AssertionError("Cooldown missing")
        except HTTPException as e: assert e.status_code==429
    with main.database(write=True) as db: db.execute("DELETE FROM ai_calls")
    with patch.object(live_ai,"status",return_value={"configured":True}), patch.object(live_ai,"generate",side_effect=live_ai.AIUnavailable("Quota reached")):
        plan=main.generate_plan()
        assert plan["source"]=="catalogue" and plan["warning"]=="Quota reached"
    with main.database(write=True) as db: db.execute("DELETE FROM ai_calls")
    bad=task.model_copy(update={"skill":"invented"})
    with patch.object(live_ai,"status",return_value={"configured":True}), patch.object(live_ai,"generate",return_value=(live_ai.PlanOutput(tasks=[bad]),"test-model")):
        assert main.generate_plan()["source"]=="catalogue"
    main.account_database.reset(token)
print("PASS: AI plan persistence, budget validation, privacy, cooldown, provider failure fallback and invalid skill rejection")
