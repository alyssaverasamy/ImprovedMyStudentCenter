import { getProgramRequirementsData } from '../services/program.services.js';

export const getProgramRequirements = async (req, res) => {  
    const program_id = req.body.program_id;
    
    const program_requirements = await getProgramRequirementsData(program_id);  
    if(program_requirements){    
            console.log("program requirement:", program_requirements)
           return res.status(200).json({      
                           message:"Found",      
                           program_requirements,    
                           })  
            }  
            else{    
                 return res.status(400).json({       
                                message:"Bad request"    
                               })  
}};




  
  
  