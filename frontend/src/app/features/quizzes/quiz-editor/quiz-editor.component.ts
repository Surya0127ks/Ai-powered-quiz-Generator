import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { QuizService } from '../../../core/services/quiz.service';
import { AuthService } from '../../../core/services/auth.service';
import { QuestionBankService, DomainTopicItem, SubTopicItem } from '../../../core/services/question-bank.service';
import { FormattedTextComponent } from '../../../shared/components/formatted-text/formatted-text.component';
import { QuestionType, CreateQuizQuestionItem } from '../../../core/models/quiz.model';

@Component({
  selector: 'app-quiz-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink, FormattedTextComponent],
  template: `
    <div class="creator-container">
      <header class="creator-header">
        <a routerLink="/dashboard" class="back-link">← Back to Dashboard</a>
        <div class="header-title-row">
          <div>
            <h1>Edit Assessment Quiz</h1>
            <p>Edit your quiz settings, rewrite questions, and manage correct answers.</p>
          </div>
        </div>
      </header>

      <form [formGroup]="quizForm" (ngSubmit)="onSubmit(true)" class="creator-form-layout">
        <!-- Section 1: Quiz Details -->
        <div class="saas-card form-section">
          <h3>📌 Quiz Details & Settings</h3>
          <p class="section-desc">Configure title, passing score, and time limit for your quiz.</p>

          <div class="form-grid-2">
            <div class="form-group">
              <label for="title">Quiz Title *</label>
              <input
                id="title"
                type="text"
                formControlName="title"
                placeholder="e.g. Advanced Angular Signals & Architecture"
                class="input-control"
              />
            </div>

            <div class="form-group">
              <label for="category">Category</label>
              <input
                id="category"
                type="text"
                formControlName="category"
                placeholder="e.g. Frontend / Computer Science"
                class="input-control"
              />
            </div>
          </div>

          <div class="form-group margin-top-sm">
            <label for="description">Description</label>
            <textarea
              id="description"
              formControlName="description"
              rows="2"
              placeholder="Internal description or notes (not shown to students)..."
              class="input-control"
            ></textarea>
          </div>

          <div class="form-group margin-top-sm">
            <label for="welcomeMessage">Welcome Message (Optional)</label>
            <textarea
              id="welcomeMessage"
              formControlName="welcomeMessage"
              rows="2"
              placeholder="e.g. Welcome to the midterm assessment. Good luck!"
              class="input-control"
            ></textarea>
          </div>

          <div class="form-group margin-top-sm">
            <label for="instructions">Instructions / Rules (Optional)</label>
            <textarea
              id="instructions"
              formControlName="instructions"
              rows="2"
              placeholder="Provide context, rules, or warnings for participants before starting..."
              class="input-control"
            ></textarea>
          </div>

          <div class="form-grid-3 margin-top-sm">
            <div class="form-group">
              <label for="passingScorePercentage">Passing Score (%) *</label>
              <input
                id="passingScorePercentage"
                type="number"
                formControlName="passingScorePercentage"
                min="1"
                max="100"
                class="input-control"
              />
            </div>

            <div class="form-group">
              <label for="timeLimitMinutes">Time Limit (Minutes)</label>
              <input
                id="timeLimitMinutes"
                type="number"
                formControlName="timeLimitMinutes"
                placeholder="Optional (e.g. 15)"
                class="input-control"
              />
            </div>

            @if (authService.userRole() !== 3) {
            <div class="form-group">
              <label for="maxStudents">👥 Max Students Allowed <span class="optional-text">(1–50)</span></label>
              <input
                id="maxStudents"
                type="number"
                formControlName="maxStudents"
                placeholder="1 to 50 (Default: 15)"
                min="1"
                max="50"
                class="input-control"
              />
            </div>
            }

            <div class="form-group">
              <label for="difficulty">Difficulty Level</label>
              <select id="difficulty" formControlName="difficulty" class="input-control">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div class="form-grid-3 margin-top-sm">
            <div class="form-group">
              <label for="totalMarks">Total Marks (Optional)</label>
              <input id="totalMarks" type="number" formControlName="totalMarks" class="input-control" placeholder="Calculated automatically if left blank" />
            </div>

            <div class="form-group">
              <label for="negativeMarkingPoints">Negative Marking Points</label>
              <input id="negativeMarkingPoints" type="number" formControlName="negativeMarkingPoints" class="input-control" placeholder="Points deducted per wrong answer (0 for none)" />
            </div>

            <div class="form-group">
              <label for="expiryDateUtc">Expiry Date / Deadline</label>
              <input id="expiryDateUtc" type="datetime-local" formControlName="expiryDateUtc" class="input-control" />
            </div>
          </div>

          <div class="form-grid-2 margin-top-sm" style="align-items: center; gap: 1.5rem; background: var(--bg-hover); padding: 1rem; border-radius: 0.5rem;">
            <div>
              <label style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                <input type="checkbox" formControlName="shuffleQuestions" class="check-control" />
                Shuffle Questions
              </label>
              <label style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600; margin-top: 0.5rem;">
                <input type="checkbox" formControlName="shuffleOptions" class="check-control" />
                Shuffle Options
              </label>
            </div>
            <div>
              <label style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                <input type="checkbox" formControlName="enableCertificate" class="check-control" />
                Issue Certificate on Pass
              </label>
              @if (authService.userRole() !== 3 && quizForm.get('enableCertificate')?.value) {
                <label style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600; margin-top: 0.5rem; margin-left: 1.5rem; color: var(--text-muted) !important;">
                  <input type="checkbox" formControlName="certificateForTopperOnly" class="check-control" />
                  Only issue to Top Scorer (Topper)
                </label>
              }
              <label style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600; margin-top: 0.5rem;">
                <input type="checkbox" formControlName="autoSubmit" class="check-control" />
                Auto-Submit on Time Up
              </label>
              <label style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600; margin-top: 0.5rem;">
                <input type="checkbox" formControlName="showResultsAfterSubmission" class="check-control" />
                Show Detailed Results After Submission
              </label>
              <label style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600; margin-top: 0.5rem;">
                <input type="checkbox" formControlName="showCorrectAnswers" class="check-control" />
                Show Correct Answers in Results
              </label>
            </div>
          </div>
        </div>

        <!-- Section 2: Questions Editor -->
        <div class="saas-card form-section margin-top">
          <div class="section-header-row">
            <div>
              <h3>❓ Questions ({{ questionsArray.length }})</h3>
              <p class="section-desc">Review, edit, add, or delete individual questions before publishing.</p>
            </div>
            <button type="button" (click)="addQuestion()" class="btn btn-outline btn-sm">➕ Add Blank Question</button>
          </div>

          <datalist id="editor-question-tag-suggestions">
            @for (tag of commonQuestionTags; track tag) {
              <option [value]="tag"></option>
            }
          </datalist>

          <div class="questions-list">
            @for (qGroup of questionGroups; track qGroup; let qIdx = $index) {
              <div [formGroup]="qGroup" class="question-card">
                <div class="q-header">
                  <div class="q-header-left">
                    <span class="q-badge">Question #{{ qIdx + 1 }}</span>
                    @if (qGroup.get('tag')?.value) {
                      <span class="q-tag-pill">🏷️ {{ qGroup.get('tag')?.value }}</span>
                    }
                  </div>
                  <div class="q-header-actions">
                    <button type="button" (click)="insertCodeSnippet(qIdx)" class="btn-code-tool" title="Insert a formatted code block">
                      &lt;/&gt; Code block
                    </button>
                    <button
                      type="button"
                      (click)="toggleQuestionPreview(qGroup)"
                      class="btn-code-tool"
                      [class.active]="isQuestionPreviewVisible(qGroup)"
                    >
                      {{ isQuestionPreviewVisible(qGroup) ? 'Hide preview' : 'Preview' }}
                    </button>
                    @if (questionsArray.length > 1) {
                      <button type="button" (click)="removeQuestion(qIdx)" class="btn-remove">Delete</button>
                    }
                  </div>
                </div>

                <div class="form-group">
                  <textarea
                    formControlName="questionText"
                    [rows]="getQuestionRows(qGroup.get('questionText')?.value)"
                    placeholder="Enter question statement here, or use the Code block button for code..."
                    class="input-control textarea-control question-statement-textarea"
                    [class.is-code-input]="looksLikeCodeText(qGroup.get('questionText')?.value)"
                  ></textarea>
                </div>

                @if (isQuestionPreviewVisible(qGroup) && qGroup.get('questionText')?.value) {
                  <div class="q-preview-box">
                    <span class="q-preview-label">Student view preview</span>
                    <app-formatted-text [text]="qGroup.get('questionText')?.value" variant="question" />
                  </div>
                }

                <div class="form-grid-3 margin-top-sm">
                  <div class="form-group">
                    <label>Question Type</label>
                    <select
                      formControlName="type"
                      (change)="onQuestionTypeChange(qIdx)"
                      class="input-control"
                    >
                      <option [value]="QuestionType.SingleChoice">Multiple Choice (Single Answer)</option>
                      <option [value]="QuestionType.TrueFalse">True / False</option>
                    </select>
                  </div>

                  <div class="form-group">
                    <label>Points</label>
                    <input type="number" formControlName="points" min="1" class="input-control" />
                  </div>

                  <div class="form-group">
                    <label>Topic Tag <span class="optional-text">(Optional)</span></label>
                    <input
                      type="text"
                      formControlName="tag"
                      list="editor-question-tag-suggestions"
                      placeholder="e.g. OOP, Arrays, SQL"
                      maxlength="60"
                      class="input-control"
                    />
                  </div>
                </div>

                <div class="form-group margin-top-sm">
                  <label>Explanation / Answer Key Notes</label>
                  <textarea
                    formControlName="explanation"
                    rows="2"
                    placeholder="Explanation shown to participants after submission..."
                    class="input-control textarea-control"
                  ></textarea>
                </div>

                <!-- Answer Options -->
                <div class="options-wrapper">
                  <div class="options-header">
                    <label>Answer Options (Check the correct answer)</label>
                    @if (qGroup.get('type')?.value === QuestionType.SingleChoice) {
                      <button type="button" (click)="addOption(qIdx)" class="link-btn">+ Add Option</button>
                    }
                  </div>

                  <div>
                    @for (optGroup of getOptionGroups(qGroup); track optGroup; let oIdx = $index) {
                      <div [formGroup]="optGroup" class="option-row">
                        <input
                          type="checkbox"
                          formControlName="isCorrect"
                          title="Mark as correct answer"
                          class="check-control"
                        />
                        <textarea
                          formControlName="optionText"
                          [rows]="getOptionRows(optGroup.get('optionText')?.value)"
                          placeholder="Option {{ oIdx + 1 }} text..."
                          class="input-control option-input option-textarea"
                          [class.is-code-input]="looksLikeCodeText(optGroup.get('optionText')?.value)"
                        ></textarea>
                        @if (getOptionGroups(qGroup).length > 2 && qGroup.get('type')?.value === QuestionType.SingleChoice) {
                          <button type="button" (click)="removeOption(qIdx, oIdx)" class="btn-opt-delete">✕</button>
                        }
                      </div>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Submission Bar -->
        <div class="form-actions-bar margin-top">
          @if (authService.userRole() !== 3) {
            <button type="button" (click)="onSubmit(false)" [disabled]="quizForm.invalid || isLoading()" class="btn btn-outline">
              @if (isSavingDraft()) {
                <span class="ai-spinner-row">
                  <svg class="ai-spinner-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10" stroke-dasharray="32" stroke-dashoffset="12" stroke-linecap="round"></circle>
                  </svg>
                  <span>Saving Draft...</span>
                </span>
              } @else {
                <span>Save as Draft</span>
              }
            </button>
          }
          <button type="button" (click)="onSubmit(true)" [disabled]="quizForm.invalid || isLoading()" class="btn btn-primary">
            @if (isPublishing()) {
              <span class="ai-spinner-row">
                <svg class="ai-spinner-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <circle cx="12" cy="12" r="10" stroke-dasharray="32" stroke-dashoffset="12" stroke-linecap="round"></circle>
                </svg>
                <span>{{ authService.userRole() === 3 ? 'Starting...' : 'Publishing...' }}</span>
              </span>
            } @else {
              <span>🚀 {{ authService.userRole() === 3 ? 'Start Assessment' : 'Publish & Generate Share Link' }}</span>
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .creator-container { max-width: 960px; margin: 0 auto; padding: 2.0rem 1.5rem; }
    .creator-header { margin-bottom: 1.5rem; }
    .back-link { color: var(--color-primary) !important; font-weight: 600; text-decoration: none; font-size: 0.875rem; margin-bottom: 0.5rem; display: inline-block; }
    .header-title-row h1 { font-size: 2.0rem; font-weight: 800; color: var(--text-primary) !important; margin: 0.25rem 0; letter-spacing: -0.02em; }
    .header-title-row p { font-size: 0.95rem; color: var(--text-secondary) !important; margin: 0; }

    /* Mode Switcher */
    .tab-switch-bar {
      display: flex;
      gap: 0.5rem;
      background: var(--bg-surface);
      border: 1px solid var(--border-hairline);
      padding: 0.35rem;
      border-radius: 0.5rem;
      margin-bottom: 1.75rem;
    }
    .tab-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem 1.0rem;
      border-radius: 0.375rem;
      border: none;
      background: transparent;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.15s ease;
      .tab-svg { width: 18px; height: 18px; stroke: var(--text-secondary); }
      &.active {
        background: var(--color-primary-50);
        color: var(--color-primary) !important;
        .tab-svg { stroke: var(--color-primary); }
      }
      &.tab-btn-ai.active {
        background: var(--color-ai-bg);
        color: var(--color-ai-purple) !important;
        .tab-svg { stroke: var(--color-ai-purple); }
      }
    }

    /* Generator Panel */
    .generator-panel {
      padding: 1.75rem;
      background: var(--bg-surface);
      border: 1px solid var(--border-hairline);
      border-top: 3px solid var(--color-primary-600);
      border-radius: var(--radius-xl);
      .panel-desc { font-size: 0.875rem; color: var(--text-secondary) !important; margin: 0.25rem 0 1.25rem 0; }
    }
    .margin-top-sm { margin-top: 0.85rem; }
    .margin-top-xs { margin-top: 0.5rem; }
    .optional-text { font-weight: 400; color: var(--text-muted) !important; font-size: 0.75rem; }
    .width-full { width: 100%; }
    .mb-2 { margin-bottom: 0.5rem; }

    .key-toggle-row { text-align: right; }
    .toggle-key-link {
      background: none;
      border: none;
      color: var(--text-muted) !important;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      text-decoration: underline;
      &:hover { color: var(--color-primary) !important; }
    }

    .error-actions { display: flex; gap: 0.5rem; align-items: center; }

    /* AI Spinner & Loading Shimmer */
    .ai-spinner-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
    }
    .ai-spinner-svg {
      width: 18px;
      height: 18px;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      100% { transform: rotate(360deg); }
    }

    .ai-generating-loader {
      background: var(--bg-surface);
      border: 1px solid var(--border-hairline);
      border-left: 3px solid var(--color-primary-600);
      border-radius: var(--radius-xl);
      padding: 1.5rem;
      box-shadow: var(--shadow-sm);
    }

    .loader-header {
      display: flex;
      align-items: center;
      gap: 1.0rem;
      margin-bottom: 1.25rem;
      h4 { font-size: 1.05rem; font-weight: 800; color: var(--text-primary) !important; margin: 0; }
      p { font-size: 0.85rem; color: var(--text-muted) !important; margin-top: 0.15rem; }
    }
    .ai-pulsing-icon {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-lg);
      background: var(--color-ai-bg);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      animation: scalePulse 1.5s ease-in-out infinite;
    }
    @keyframes scalePulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.08); }
    }

    .shimmer-card-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .shimmer-item {
      background: var(--bg-app);
      border: 1px solid var(--border-hairline);
      border-radius: var(--radius-lg);
      padding: 1.0rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .shimmer-line {
      height: 12px;
      border-radius: 4px;
      background: linear-gradient(90deg, var(--bg-hover) 25%, var(--border-hairline) 50%, var(--bg-hover) 75%);
      background-size: 200% 100%;
      animation: shimmerMove 1.5s infinite;
    }
    .line-title { width: 70%; height: 14px; }
    .line-option { width: 90%; }
    .line-option.short { width: 50%; }

    @keyframes shimmerMove {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .form-section { padding: 1.5rem; h3 { font-size: 1.15rem; font-weight: 800; color: var(--text-primary) !important; margin: 0; } .section-desc { font-size: 0.85rem; color: var(--text-muted) !important; margin: 0.25rem 0 1.25rem 0; } }
    .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.0rem; }
    .form-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.0rem; }

    .margin-top { margin-top: 1.5rem; }
    .margin-bottom { margin-bottom: 1.5rem; }
    .section-header-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.25rem; }

    .questions-list { display: flex; flex-direction: column; gap: 1.25rem; }
    .question-card { background: var(--bg-app); border: 1px solid var(--border-hairline); padding: 1.5rem; border-radius: var(--radius-xl); box-shadow: var(--shadow-sm); }
    .q-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; }
    .q-header-left { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
    .q-badge { font-size: 0.75rem; font-weight: 700; background: var(--color-primary-50); color: var(--color-primary) !important; padding: 0.2rem 0.6rem; border-radius: 9999px; border: 1px solid var(--color-primary-200); }
    .q-tag-pill { font-size: 0.72rem; font-weight: 700; background: var(--color-ai-bg); color: var(--color-ai-purple) !important; padding: 0.2rem 0.55rem; border-radius: 9999px; border: 1px solid var(--color-ai-border); }
    .btn-remove { background: none; border: none; color: var(--color-danger) !important; font-size: 0.8rem; font-weight: 700; cursor: pointer; }

    .options-wrapper { margin-top: 0.85rem; padding-top: 0.85rem; border-top: 1px dashed var(--border-input); }
    .options-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; label { font-size: 0.825rem; font-weight: 700; color: var(--text-primary) !important; } }
    .link-btn { background: none; border: none; color: var(--color-primary) !important; font-weight: 700; font-size: 0.8rem; cursor: pointer; }

    .option-row { display: flex; align-items: center; gap: 0.65rem; margin-bottom: 0.5rem; }
    .check-control { width: 18px; height: 18px; accent-color: var(--color-primary); cursor: pointer; }
    .option-input { flex-grow: 1; }
    .btn-opt-delete { background: var(--color-danger-bg); border: 1px solid var(--color-danger-border); color: var(--color-danger); border-radius: 4px; padding: 0.35rem 0.6rem; font-weight: 700; cursor: pointer; }

    .form-actions-bar { display: flex; justify-content: flex-end; gap: 0.85rem; }
    .q-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
    .q-header-left { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
    .q-header-actions { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
    .btn-code-tool {
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      color: var(--text-body);
      border-radius: 6px;
      padding: 0.25rem 0.6rem;
      font-size: 0.75rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
      &:hover {
        border-color: var(--color-primary-300);
        color: var(--color-primary-700);
      }
      &.active {
        background: var(--color-primary-50);
        border-color: var(--color-primary-600);
        color: var(--color-primary-700);
      }
    }
    .textarea-control {
      resize: vertical;
      line-height: 1.5;
      font-family: inherit;
      min-height: 44px;
    }
    .question-statement-textarea {
      font-weight: 500;
      font-size: 0.96rem;
    }
    .is-code-input {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, monospace);
      font-size: 0.86rem;
      line-height: 1.55;
      tab-size: 4;
    }
    .q-preview-box {
      margin-top: 0.65rem;
      padding: 0.85rem 1rem;
      background: var(--bg-surface);
      border: 1px solid var(--color-primary-200);
      border-left: 3px solid var(--color-primary-600);
      border-radius: var(--radius-md);
      min-width: 0;
    }
    .q-preview-label {
      display: block;
      font-size: 0.72rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--color-primary-700);
      margin-bottom: 0.35rem;
    }
    .option-row { display: flex; align-items: flex-start; gap: 0.65rem; margin-bottom: 0.55rem; }
    .option-row .check-control { margin-top: 0.55rem; flex-shrink: 0; }
    .option-textarea { resize: vertical; min-height: 40px; line-height: 1.45; min-width: 0; flex: 1; }
    .toast-notification {
      position: fixed;
      top: 80px;
      right: 24px;
      z-index: 1100;
      background: var(--text-primary);
      color: #ffffff;
      padding: 0.75rem 1.25rem;
      border-radius: var(--radius-md);
      font-size: 0.875rem;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
    }

    .alert-danger {
      background: var(--color-danger-bg);
      border: 1px solid var(--color-danger-border);
      color: var(--color-danger) !important;
      padding: 1.0rem;
      border-radius: var(--radius-md);
      font-weight: 600;
      font-size: 0.875rem;
      .alert-content { display: flex; align-items: center; gap: 0.5rem; svg { stroke: var(--color-danger); flex-shrink: 0; } }
    }

    @media (max-width: 700px) {
      .creator-container { padding: 1.25rem 1rem 2rem; }
      .header-title-row h1 { font-size: 1.6rem; }
      .form-section, .question-card { padding: 1rem; }
      .form-grid-2, .form-grid-3 { grid-template-columns: minmax(0, 1fr); gap: 0.5rem; }
      .section-header-row { flex-direction: column; gap: 0.75rem; }
      .quick-publish-bar { align-items: stretch; flex-direction: column; gap: 0.75rem; }
      .qpb-actions { display: grid; grid-template-columns: 1fr; width: 100%; gap: 0.5rem; }
      .qpb-actions .btn, .form-actions-bar .btn { width: 100%; justify-content: center; }
      .form-actions-bar { flex-direction: column-reverse; gap: 0.5rem; }
      .option-row { align-items: flex-start; flex-wrap: nowrap; }
      .option-input { min-width: 0; flex: 1; }
      .btn-opt-delete { min-width: 38px; min-height: 38px; flex-shrink: 0; }
    }
  `]
})
export class QuizEditorComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly quizService = inject(QuizService);
  private readonly questionBankService = inject(QuestionBankService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public readonly authService = inject(AuthService);

  readonly QuestionType = QuestionType;
  readonly creationMode = signal<'smart' | 'manual'>('smart');
  readonly isLoading = signal(false);
  readonly isGenerating = signal(false);
  readonly isPublishing = signal(false);
  readonly isSavingDraft = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showSuccessToast = signal(false);
  readonly successToastMessage = signal('');
  readonly showApiKeyInput = signal(false);

  readonly domainTopics = signal<DomainTopicItem[]>([]);
  readonly availableSubTopics = signal<SubTopicItem[]>([]);

  customTopic = '';
  customApiKey = '';
  selectedDomainId = '';
  selectedSubTopicId = '';
  requestedQuestionCount = 10;
  selectedDifficulty = 'Mixed';

  readonly commonQuestionTags = [
    'OOP', 'Arrays', 'Strings', 'Algorithms', 'Recursion',
    'SQL', 'Joins', 'Async/Await', 'REST API', 'React',
    'Angular', 'Python', 'TypeScript', 'Git', 'Docker'
  ];

  readonly quizForm = this.fb.group({
    title: ['', [Validators.required]],
    description: [''],
    category: ['General'],
    difficulty: ['Intermediate'],
    passingScorePercentage: [70, [Validators.required, Validators.min(1), Validators.max(100)]],
    timeLimitMinutes: [null as number | null],
    negativeMarkingPoints: [null as number | null, [Validators.min(0)]],
    shuffleQuestions: [false],
    shuffleOptions: [false],
    expiryDateUtc: [null as string | null],
    enableCertificate: [false],
    certificateForTopperOnly: [false],
    autoSubmit: [false],
    showResultsAfterSubmission: [true],
    showCorrectAnswers: [true],
    totalMarks: [null as number | null],
    welcomeMessage: [''],
    instructions: [''],
    maxStudents: [15, [Validators.required, Validators.min(1), Validators.max(50)]],
    questions: this.fb.array([this.createQuestionGroup()])
  });

  
  quizId: string = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.quizId = params.get('id') || '';
      if (this.quizId) {
        this.loadQuiz();
      }
    });
  }

  loadQuiz(): void {
    this.isLoading.set(true);
    this.quizService.getQuizById(this.quizId).subscribe({
      next: (quiz) => {
        this.isLoading.set(false);
        this.quizForm.patchValue({
          title: quiz.title,
          description: quiz.description,
          category: quiz.category,
          difficulty: quiz.difficulty,
          passingScorePercentage: quiz.passingScorePercentage,
          timeLimitMinutes: quiz.timeLimitMinutes,
          negativeMarkingPoints: quiz.negativeMarkingPoints,
          shuffleQuestions: quiz.shuffleQuestions,
          shuffleOptions: quiz.shuffleOptions,
          expiryDateUtc: quiz.expiryDateUtc,
          enableCertificate: quiz.enableCertificate,
          certificateForTopperOnly: quiz.certificateForTopperOnly ?? false,
          autoSubmit: quiz.autoSubmit,
          showResultsAfterSubmission: quiz.showResultsAfterSubmission,
          showCorrectAnswers: quiz.showCorrectAnswers,
          totalMarks: quiz.totalMarks,
          welcomeMessage: quiz.welcomeMessage,
          instructions: quiz.instructions,
          maxStudents: quiz.maxStudents ?? 15
        });

        const groups = (quiz.questions || []).map(q => {
          const optsArray = this.fb.array(
            (q.options || []).map(opt => this.fb.group({
              id: [opt.id],
              optionText: [opt.optionText, Validators.required],
              isCorrect: [opt.isCorrect || false]
            }))
          );

          return this.fb.group({
            id: [q.id],
            questionText: [q.questionText, Validators.required],
            type: [q.type || this.QuestionType.SingleChoice, Validators.required],
            points: [q.points || 1, [Validators.required, Validators.min(1)]],
            tag: [q.tag || ''],
            explanation: [q.explanation || ''],
            options: optsArray
          });
        });

        this.quizForm.setControl('questions', this.fb.array(groups));
        this.quizForm.updateValueAndValidity();
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Failed to load quiz');
      }
    });
  }

  setMode(mode: 'manual' | 'smart'): void {
    this.creationMode.set(mode);
    this.errorMessage.set(null);
  }

  onDomainChange(): void {
    const domain = this.domainTopics().find(d => d.id === this.selectedDomainId);
    if (domain) {
      this.availableSubTopics.set(domain.subTopics || []);
      if (!this.customTopic) {
        this.customTopic = domain.name;
      }
      this.quizForm.patchValue({
        title: `${domain.name} Knowledge Assessment`,
        category: domain.name
      });
    } else {
      this.availableSubTopics.set([]);
    }
    this.selectedSubTopicId = '';
  }

  generateSmartQuestions(): void {
    const topicToUse = this.customTopic.trim() || (this.domainTopics().find(d => d.id === this.selectedDomainId)?.name ?? 'General Knowledge');

    if (!topicToUse) {
      this.errorMessage.set('Please enter a topic prompt or select a domain category.');
      return;
    }

    this.isGenerating.set(true);
    this.errorMessage.set(null);

    this.questionBankService.generateQuestions({
      domainTopicId: this.selectedDomainId || undefined,
      subTopicId: this.selectedSubTopicId || undefined,
      customTopic: topicToUse,
      questionCount: Math.min(30, Math.max(1, Math.floor(Number(this.requestedQuestionCount) || 10))),
      difficulty: this.selectedDifficulty,
      apiKey: this.customApiKey ? this.customApiKey.trim() : undefined
    }).subscribe({
      next: (generatedQuestions) => {
        this.isGenerating.set(false);
        if (generatedQuestions && generatedQuestions.length > 0) {
          if (!this.quizForm.value.title) {
            this.quizForm.patchValue({
              title: `${topicToUse} Assessment`,
              category: topicToUse
            });
          }
          this.populateQuestionsArray(generatedQuestions);
          this.successToastMessage.set(`✨ Generated ${generatedQuestions.length} live questions via Groq AI!`);
          this.showSuccessToast.set(true);
          setTimeout(() => this.showSuccessToast.set(false), 3500);
        } else {
          this.showApiKeyInput.set(true);
          this.errorMessage.set('Groq AI returned no questions. Please enter your API key or check your topic prompt and click Retry.');
        }
      },
      error: (err) => {
        this.isGenerating.set(false);
        this.showApiKeyInput.set(true);
        const msg = err.error?.message || 'Failed to generate questions via Groq AI. You can enter a custom Groq API key below and click Retry.';
        this.errorMessage.set(msg);
      }
    });
  }

  populateQuestionsArray(questions: CreateQuizQuestionItem[]): void {
    const groups = questions.map(q => {
      const optsArray = this.fb.array(
        (q.options || []).map(opt => this.fb.group({
          optionText: [opt.optionText, Validators.required],
          isCorrect: [opt.isCorrect || false]
        }))
      );

      return this.fb.group({
        questionText: [q.questionText, Validators.required],
        type: [q.type || QuestionType.SingleChoice, Validators.required],
        points: [q.points || 1, [Validators.required, Validators.min(1)]],
        tag: [q.tag || ''],
        explanation: [q.explanation || ''],
        options: optsArray
      });
    });

    this.quizForm.setControl('questions', this.fb.array(groups));
    this.quizForm.updateValueAndValidity();
  }

  get questionsArray(): FormArray {
    return this.quizForm.get('questions') as FormArray;
  }

  get questionGroups(): FormGroup[] {
    return this.questionsArray.controls as FormGroup[];
  }

  getOptionGroups(qGroup: FormGroup): FormGroup[] {
    return (qGroup.get('options') as FormArray).controls as FormGroup[];
  }

  getOptionsArray(qIndex: number): FormArray {
    return this.questionsArray.at(qIndex).get('options') as FormArray;
  }

  createQuestionGroup(): FormGroup {
    return this.fb.group({
      id: [null],
      questionText: ['', Validators.required],
      type: [QuestionType.SingleChoice, Validators.required],
      points: [1, [Validators.required, Validators.min(1)]],
      tag: [''],
      explanation: [''],
      options: this.fb.array([
        this.fb.group({ id: [null], optionText: '', isCorrect: true }),
        this.fb.group({ id: [null], optionText: '', isCorrect: false }),
        this.fb.group({ id: [null], optionText: '', isCorrect: false }),
        this.fb.group({ id: [null], optionText: '', isCorrect: false })
      ])
    });
  }

  addQuestion(): void {
    this.questionsArray.push(this.createQuestionGroup());
  }

  private readonly questionPreviewOverrides = new WeakMap<FormGroup, boolean>();

  looksLikeCodeText(value: unknown): boolean {
    const str = String(value ?? '');
    return str.includes('```') || str.includes('`') || /\n\s{2,}|\b(def|function|class|const|let|var|int|printf|console\.log|SELECT)\b|;\s*(\n|$)/.test(str);
  }

  getQuestionRows(value: unknown): number {
    const lines = String(value ?? '').split('\n').length;
    return Math.min(10, Math.max(2, lines));
  }

  getOptionRows(value: unknown): number {
    const lines = String(value ?? '').split('\n').length;
    return Math.min(5, Math.max(1, lines));
  }

  isQuestionPreviewVisible(qGroup: FormGroup): boolean {
    const override = this.questionPreviewOverrides.get(qGroup);
    if (override !== undefined) return override;
    return this.looksLikeCodeText(qGroup.get('questionText')?.value);
  }

  toggleQuestionPreview(qGroup: FormGroup): void {
    this.questionPreviewOverrides.set(qGroup, !this.isQuestionPreviewVisible(qGroup));
  }

  insertCodeSnippet(qIndex: number): void {
    const qGroup = this.questionsArray.at(qIndex) as FormGroup;
    const ctrl = qGroup.get('questionText');
    const existing = String(ctrl?.value ?? '').trimEnd();
    const snippet = '```python\n# Enter code here\n```';
    ctrl?.setValue(existing ? `${existing}\n${snippet}` : snippet);
    this.questionPreviewOverrides.set(qGroup, true);
  }

  removeQuestion(qIndex: number): void {
    if (this.questionsArray.length > 1) {
      this.questionsArray.removeAt(qIndex);
    }
  }

  addOption(qIndex: number): void {
    this.getOptionsArray(qIndex).push(
      this.fb.group({ id: [null], optionText: '', isCorrect: false })
    );
  }

  removeOption(qIndex: number, oIndex: number): void {
    const opts = this.getOptionsArray(qIndex);
    if (opts.length > 2) {
      opts.removeAt(oIndex);
    }
  }

  onQuestionTypeChange(qIndex: number): void {
    const qGroup = this.questionsArray.at(qIndex);
    const type = qGroup.get('type')?.value;
    const opts = this.getOptionsArray(qIndex);

    opts.clear();
    if (type === QuestionType.TrueFalse) {
      opts.push(this.fb.group({ id: [null], optionText: 'True', isCorrect: true }));
      opts.push(this.fb.group({ id: [null], optionText: 'False', isCorrect: false }));
    } else {
      opts.push(this.fb.group({ id: [null], optionText: '', isCorrect: true }));
      opts.push(this.fb.group({ id: [null], optionText: '', isCorrect: false }));
      opts.push(this.fb.group({ id: [null], optionText: '', isCorrect: false }));
      opts.push(this.fb.group({ id: [null], optionText: '', isCorrect: false }));
    }
  }

  onSubmit(isPublished: boolean): void {
    if (this.quizForm.invalid) {
      this.errorMessage.set('Please fill out all required fields and options before submitting.');
      return;
    }

    // Force students to only save as drafts (never published/shareable)
    const finalIsPublished = this.authService.userRole() === 3 ? false : isPublished;

    this.isLoading.set(true);
    if (finalIsPublished) {
      this.isPublishing.set(true);
    } else {
      this.isSavingDraft.set(true);
    }
    this.errorMessage.set(null);

    const values = this.quizForm.value;

    const requestData = {
      title: values.title!,
      description: values.description || undefined,
      category: values.category || 'General',
      difficulty: values.difficulty || 'Intermediate',
      isPublished: finalIsPublished,
      passingScorePercentage: values.passingScorePercentage!,
      timeLimitMinutes: values.timeLimitMinutes || undefined,
      negativeMarkingPoints: values.negativeMarkingPoints || undefined,
      shuffleQuestions: values.shuffleQuestions || false,
      shuffleOptions: values.shuffleOptions || false,
      expiryDateUtc: values.expiryDateUtc ? new Date(values.expiryDateUtc).toISOString() : undefined,
      enableCertificate: values.enableCertificate || false,
      certificateForTopperOnly: values.certificateForTopperOnly || false,
      autoSubmit: values.autoSubmit || false,
      showResultsAfterSubmission: values.showResultsAfterSubmission ?? true,
      showCorrectAnswers: values.showCorrectAnswers ?? true,
      totalMarks: values.totalMarks || undefined,
      welcomeMessage: values.welcomeMessage || undefined,
      instructions: values.instructions || undefined,
      maxStudents: Math.min(50, Math.max(1, Math.floor(Number(values.maxStudents) || 15))),
      questions: values.questions as any[]
    };

    this.quizService.updateQuiz(this.quizId, requestData).subscribe({
      next: (quiz) => {
        this.isLoading.set(false);
        this.isPublishing.set(false);
        this.isSavingDraft.set(false);
        if (this.authService.userRole() === 3) {
          this.router.navigate(['/quiz', this.quizId]);
        } else {
          this.router.navigate(['/dashboard']);
          this.showSuccessToast.set(true);
          this.successToastMessage.set('Quiz updated successfully!');
          setTimeout(() => this.showSuccessToast.set(false), 3000);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.isPublishing.set(false);
        this.isSavingDraft.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to update quiz. Please try again.');
      }
    });
  }
}
