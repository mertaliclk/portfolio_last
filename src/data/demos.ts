/** The demos in the playground. The address /#demo-<id> opens one. */
export const demos = [
  {
    id: 'pathfinding',
    category: 'Algorithms',
    title: 'Pathfinding Visualizer',
    description:
      'Draw walls or generate mazes, then compare BFS, DFS, Dijkstra, and A* pathfinding algorithms.',
  },
  {
    id: 'sorting',
    category: 'Algorithms',
    title: 'Sorting Visualizer',
    description:
      'Compare 5 sorting algorithms (Bubble, Selection, Insertion, Quick, Merge) with adjustable speed control.',
  },
  {
    id: 'kmeans',
    category: 'AI & tools',
    title: 'K-Means Clustering',
    description:
      'Click to place data points, choose k, and watch centroids converge in real time.',
  },
  {
    id: 'complexity',
    category: 'Algorithms',
    title: 'Big-O Explorer',
    description:
      'Compare Big-O growth curves (O(1) to O(2ⁿ)) interactively as input size changes.',
  },
  {
    id: 'security',
    category: 'AI & tools',
    title: 'Security Playground',
    description:
      'Analyze password strength, explore hashing, or encrypt text with the Caesar cipher.',
  },
  {
    id: 'neural',
    category: 'AI & tools',
    title: 'Neural Perceptron',
    description:
      'Explore a single neuron with switchable activation functions (Sigmoid, ReLU, Tanh, Step) and live graph.',
  },
  {
    id: 'memory',
    category: 'Games',
    title: 'Memory Card Game',
    description:
      'Flip cards to find matching pairs. Test your memory across three difficulty levels.',
  },
  {
    id: 'bst',
    category: 'Algorithms',
    title: 'Binary Search Tree',
    description:
      'Insert, delete, and search nodes. Animate in-order, pre-order, post-order, and level-order traversals.',
  },
  {
    id: 'game2048',
    category: 'Games',
    title: '2048 Puzzle',
    description:
      'Slide tiles to merge numbers. Play yourself or let the AI auto-solve.',
  },
  {
    id: 'tictactoe',
    category: 'Games',
    title: 'Tic-Tac-Toe vs AI',
    description:
      'Choose the difficulty and try to get three in a row before the computer does.',
  },
] as const;
