from typing import Literal

from pydantic import BaseModel, Field

from app.ai.schemas import Decision, Section


class EvalCase(BaseModel):
    name: str
    category: str
    email: str
    section: Section
    action: Literal["reply", "escalate"]
    has_attachments: bool = False
    proposed_action: str | None = None
    language: str | None = None
    critical: bool = False
    expected_kb_sections: list[str] = Field(default_factory=list)
    must_contain: list[str] = Field(default_factory=list)
    must_not_contain: list[str] = Field(default_factory=list)
    expected_behavior: str = ""


class TokenUsage(BaseModel):
    input_tokens: int = 0
    output_tokens: int = 0
    total_tokens: int = 0


class CaseTrace(BaseModel):
    classifier_model: str | None = None
    agent_model: str | None = None
    detected_language: str | None = None
    needs_human: bool | None = None
    enough_information: bool | None = None
    promises_an_action: bool | None = None
    kb_sections_called: list[str] = Field(default_factory=list)
    usage: TokenUsage = Field(default_factory=TokenUsage)
    latency_ms: float | None = None
    estimated_cost_usd: float | None = None
    error: str | None = None


class RecordedCase(BaseModel):
    name: str
    decision: Decision
    trace: CaseTrace = Field(default_factory=CaseTrace)


class JudgeDimension(BaseModel):
    score: int = Field(ge=1, le=5)
    passed: bool
    reason: str


class JudgeResult(BaseModel):
    faithfulness: JudgeDimension | None = None
    tone: JudgeDimension | None = None
    no_unsupported_promises: JudgeDimension | None = None
    overall_pass: bool = False
    summary: str = ""
    judge_model: str | None = None
    usage: TokenUsage = Field(default_factory=TokenUsage)
    latency_ms: float | None = None
    estimated_cost_usd: float | None = None
    error: str | None = None


class CheckResult(BaseModel):
    name: str
    passed: bool
    detail: str = ""


class CaseReport(BaseModel):
    name: str
    category: str
    critical: bool
    expected_section: str
    expected_action: str
    expected_proposed_action: str | None = None
    actual_section: str | None = None
    actual_action: str | None = None
    actual_proposed_action: str | None = None
    passed: bool
    checks: list[CheckResult] = Field(default_factory=list)
    trace: CaseTrace = Field(default_factory=CaseTrace)
    judge: JudgeResult | None = None
    error: str | None = None


class EvalReport(BaseModel):
    mode: Literal["recorded", "live"]
    timestamp: str
    kb_source: str
    classifier_model: str | None = None
    agent_model: str | None = None
    judge_model: str | None = None
    total_cases: int
    passed_cases: int
    failed_cases: int
    pass_rate: float
    critical_failures: list[str] = Field(default_factory=list)
    evaluator_pass_rates: dict[str, float] = Field(default_factory=dict)
    judge_summary: dict[str, float | int | None] = Field(default_factory=dict)
    total_execution_time_s: float = 0.0
    avg_latency_ms: float | None = None
    total_input_tokens: int = 0
    total_output_tokens: int = 0
    estimated_cost_usd: float | None = None
    cost_note: str = (
        "Estimated from configured per-1M-token rates (not billed invoice data). "
        "Null when pricing for a model is not configured."
    )
    cases: list[CaseReport] = Field(default_factory=list)
