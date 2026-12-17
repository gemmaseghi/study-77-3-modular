// Two independent judgments per round. Edit these coordinates to change the marked options.
export default [
  {
    "id": "grid_1",
    "ready": true,
    "image": "images/trials/grid_1.png",
    "maze": [
      [
        "blue",
        "white",
        "yellow",
        "white"
      ],
      [
        "orange",
        "orange",
        "blue",
        "blue"
      ],
      [
        "white",
        "white",
        "orange",
        "blue"
      ],
      [
        "blue",
        "orange",
        "white",
        "green"
      ]
    ],
    "paths": [
      {
        "id": "grid_1_incorrect_white",
        "type": "white",
        "cells": [
          [
            3,
            3
          ],
          [
            2,
            2
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ]
        ]
      },
      {
        "id": "grid_1_orange_only",
        "type": "orange",
        "cells": [
          [
            3,
            3
          ],
          [
            2,
            2
          ],
          [
            1,
            1
          ],
          [
            0,
            2
          ]
        ]
      }
    ]
  },
  {
    "id": "grid_2",
    "ready": true,
    "image": "images/trials/grid_2.png",
    "maze": [
      [
        "orange",
        "white",
        "blue",
        "yellow"
      ],
      [
        "white",
        "blue",
        "white",
        "orange"
      ],
      [
        "orange",
        "blue",
        "orange",
        "white"
      ],
      [
        "white",
        "orange",
        "green",
        "blue"
      ]
    ],
    "paths": [
      {
        "id": "grid_2_blue_only",
        "type": "blue",
        "cells": [
          [
            3,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ]
        ]
      },
      {
        "id": "grid_2_orange_only",
        "type": "orange",
        "cells": [
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ]
        ]
      }
    ]
  },
  {
    "id": "grid_3",
    "ready": true,
    "image": "images/trials/grid_3.png",
    "maze": [
      [
        "orange",
        "white",
        "white",
        "blue"
      ],
      [
        "yellow",
        "blue",
        "blue",
        "orange"
      ],
      [
        "white",
        "orange",
        "blue",
        "green"
      ],
      [
        "blue",
        "white",
        "orange",
        "white"
      ]
    ],
    "paths": [
      {
        "id": "grid_3_incorrect_split",
        "type": "split",
        "cells": [
          [
            2,
            3
          ],
          [
            1,
            0
          ]
        ]
      },
      {
        "id": "grid_3_blue_only",
        "type": "blue",
        "cells": [
          [
            2,
            3
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ]
        ]
      }
    ]
  },
  {
    "id": "grid_4",
    "ready": true,
    "image": "images/trials/grid_4.png",
    "maze": [
      [
        "white",
        "orange",
        "blue",
        "white"
      ],
      [
        "orange",
        "blue",
        "white",
        "yellow"
      ],
      [
        "green",
        "orange",
        "orange",
        "orange"
      ],
      [
        "white",
        "blue",
        "white",
        "blue"
      ]
    ],
    "paths": [
      {
        "id": "grid_4_incorrect_end",
        "type": "no_end",
        "cells": [
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ]
        ]
      },
      {
        "id": "grid_4_mixed",
        "type": "mixed",
        "cells": [
          [
            2,
            0
          ],
          [
            1,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            3
          ]
        ]
      }
    ]
  },
  {
    "id": "grid_5",
    "ready": true,
    "image": "images/trials/grid_5.png",
    "maze": [
      [
        "green",
        "blue",
        "blue",
        "white"
      ],
      [
        "orange",
        "white",
        "white",
        "blue"
      ],
      [
        "white",
        "orange",
        "orange",
        "blue"
      ],
      [
        "orange",
        "blue",
        "white",
        "yellow"
      ]
    ],
    "paths": [
      {
        "id": "grid_5_blue_only",
        "type": "blue",
        "cells": [
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ]
        ]
      },
      {
        "id": "grid_5_orange_only",
        "type": "orange",
        "cells": [
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            3,
            3
          ]
        ]
      }
    ]
  },
  {
    "id": "grid_6",
    "ready": true,
    "image": "images/trials/grid_6.png",
    "maze": [
      [
        "orange",
        "white",
        "blue",
        "blue"
      ],
      [
        "white",
        "orange",
        "white",
        "white"
      ],
      [
        "white",
        "blue",
        "orange",
        "orange"
      ],
      [
        "yellow",
        "orange",
        "blue",
        "green"
      ]
    ],
    "paths": [
      {
        "id": "grid_6_orange_only",
        "type": "orange",
        "cells": [
          [
            3,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ]
        ]
      },
      {
        "id": "grid_6_incorrect_white",
        "type": "white",
        "cells": [
          [
            3,
            3
          ],
          [
            2,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ]
        ]
      }
    ]
  },
  {
    "id": "grid_7",
    "ready": true,
    "image": "images/trials/grid_7.png",
    "maze": [
      [
        "orange",
        "white",
        "blue",
        "yellow"
      ],
      [
        "orange",
        "blue",
        "orange",
        "white"
      ],
      [
        "white",
        "white",
        "blue",
        "orange"
      ],
      [
        "blue",
        "green",
        "orange",
        "white"
      ]
    ],
    "paths": [
      {
        "id": "grid_7_mixed",
        "type": "mixed",
        "cells": [
          [
            3,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            0,
            3
          ]
        ]
      },
      {
        "id": "grid_7_blue_only",
        "type": "blue",
        "cells": [
          [
            3,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ]
        ]
      }
    ]
  },
  {
    "id": "grid_8",
    "ready": true,
    "image": "images/trials/grid_8.png",
    "maze": [
      [
        "white",
        "green",
        "blue",
        "white"
      ],
      [
        "orange",
        "white",
        "blue",
        "orange"
      ],
      [
        "blue",
        "orange",
        "white",
        "yellow"
      ],
      [
        "white",
        "blue",
        "orange",
        "white"
      ]
    ],
    "paths": [
      {
        "id": "grid_8_blue_only",
        "type": "blue",
        "cells": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            3
          ]
        ]
      },
      {
        "id": "grid_8_orange_only",
        "type": "orange",
        "cells": [
          [
            0,
            1
          ],
          [
            1,
            0
          ],
          [
            2,
            1
          ],
          [
            3,
            2
          ],
          [
            2,
            3
          ]
        ]
      }
    ]
  }
];
