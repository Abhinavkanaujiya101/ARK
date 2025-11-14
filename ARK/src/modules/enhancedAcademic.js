const { AcademicProgress } = require('../database/models');
const AIEnhancer = require('./aiEnhancer');
const math = require('mathjs');

class EnhancedAcademicModule {
  constructor() {
    this.aiEnhancer = new AIEnhancer();
    this.solvers = {
      math: new MathSolver(),
      physics: new PhysicsSolver(),
      chemistry: new ChemistrySolver()
    };
  }

  async process(message, userId = null) {
    const context = this.analyzeAcademicQuery(message);
    const solver = this.solvers[context.subject];
    
    if (!solver) {
      return {
        type: 'academic',
        error: `Subject ${context.subject} not supported`,
        availableSubjects: Object.keys(this.solvers)
      };
    }

    const solution = await solver.solve(context.problem, context.topic);
    
    // Track progress if user is logged in
    if (userId) {
      await this.updateAcademicProgress(userId, context, solution);
    }

    // Get AI-enhanced explanation
    const aiExplanation = await this.aiEnhancer.enhanceResponse(
      { context, solution }, 
      message, 
      'academic'
    );

    return {
      type: 'academic',
      subject: context.subject,
      topic: context.topic,
      problem: context.problem,
      solution: {
        ...solution,
        aiExplanation
      },
      relatedConcepts: await this.getRelatedConcepts(context.topic),
      practiceProblems: await this.generatePracticeProblems(context),
      visualAids: this.generateVisualAids(context, solution)
    };
  }

  async updateAcademicProgress(userId, context, solution) {
    const progress = await AcademicProgress.findOne({
      userId,
      subject: context.subject,
      topic: context.topic
    });

    if (progress) {
      progress.problemsAttempted += 1;
      if (solution.correct) {
        progress.problemsSolved += 1;
      }
      progress.progress = (progress.problemsSolved / progress.problemsAttempted) * 100;
      await progress.save();
    } else {
      await AcademicProgress.create({
        userId,
        subject: context.subject,
        topic: context.topic,
        problemsAttempted: 1,
        problemsSolved: solution.correct ? 1 : 0,
        progress: solution.correct ? 100 : 0
      });
    }
  }

  generateVisualAids(context, solution) {
    if (context.subject === 'math') {
      return this.generateMathVisualization(context.problem, solution);
    }
    return null;
  }

  generateMathVisualization(problem, solution) {
    // Generate LaTeX for mathematical expressions
    return {
      latex: this.convertToLatex(problem),
      graph: this.generateGraphData(problem),
      steps: solution.steps.map(step => ({
        ...step,
        latex: this.convertToLatex(step.result)
      }))
    };
  }
}

module.exports = EnhancedAcademicModule;