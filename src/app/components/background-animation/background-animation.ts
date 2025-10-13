import { NgFor } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-background-animation',
  imports: [NgFor],
  templateUrl: './background-animation.html',
  styleUrl: './background-animation.css'
})
export class BackgroundAnimation {
  particles: any[] = [];

  constructor() { }

  ngOnInit(): void {
    // Generate random particles
    for (let i = 0; i < 30; i++) {
      this.particles.push({
        id: i,
        size: Math.random() * 20 + 5,
        posX: Math.random() * 100,
        posY: Math.random() * 100,
        delay: Math.random() * 5,
        duration: Math.random() * 20 + 10,
        opacity: Math.random() * 0.5 + 0.1
      });
    }
  }
}
