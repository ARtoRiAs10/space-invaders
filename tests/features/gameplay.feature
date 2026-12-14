Feature: Space Invaders gameplay logic
  As a player
  I want projectiles, particles and collisions to behave predictably
  So that the game feels fair

  Scenario: Player projectile moves upward
    Given a projectile at the origin moving up
    When it updates
    Then its y position decreases

  Scenario: Invader projectile moves downward
    Given an invader projectile moving down
    When it updates
    Then its y position increases

  Scenario: Fading particles lose opacity
    Given a fading particle
    When it updates
    Then its opacity is slightly below 1

  Scenario: A player tip is available without an AI key
    Given a game state with one life left
    When a tip is requested
    Then a rule-based tip is returned
